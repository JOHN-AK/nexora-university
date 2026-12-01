import AuditLog from '../models/AuditLog.js';

/**
 * Audit logging service
 * Following blueprint Section 13.1
 */

/**
 * Create an audit log entry
 * @param {Object} params - Audit log parameters
 * @param {Object} params.actor - Actor information { userId, role, email }
 * @param {string} params.action - Action performed
 * @param {Object} params.target - Target resource { resourceType, resourceId, resourceIdentifier }
 * @param {string} params.outcome - Outcome (success/failure/partial)
 * @param {Object} params.metadata - Additional context
 * @param {Object} params.request - Express request object for IP/user agent
 */
export const createAuditLog = async ({
  actor,
  action,
  target = {},
  outcome,
  metadata = {},
  request = null,
}) => {
  try {
    const auditLog = await AuditLog.create({
      actor,
      action,
      target,
      outcome,
      metadata,
      ipAddress: request?.ip || request?.connection?.remoteAddress,
      userAgent: request?.get('user-agent'),
      timestamp: new Date(),
    });

    return auditLog;
  } catch (error) {
    // Audit logging should never break the main application flow
    console.error('Failed to create audit log:', error.message);
    return null;
  }
};

/**
 * Log successful login
 */
export const logLoginSuccess = async (user, request) => {
  return createAuditLog({
    actor: {
      userId: user.userId || user._id,
      role: user.role,
      email: user.email,
    },
    action: 'login.success',
    outcome: 'success',
    request,
  });
};

/**
 * Log failed login attempt
 */
export const logLoginFailure = async (email, reason, request) => {
  return createAuditLog({
    actor: {
      userId: null,
      role: 'system',
      email: email || 'unknown',
    },
    action: 'login.failure',
    outcome: 'failure',
    metadata: { reason },
    request,
  });
};

/**
 * Log account creation
 */
export const logAccountCreated = async (creator, targetUser, targetProfile, request) => {
  return createAuditLog({
    actor: {
      userId: creator.userId || creator._id,
      role: creator.role,
      email: creator.email,
    },
    action: 'account.created',
    target: {
      resourceType: targetUser.role,
      resourceId: targetUser._id,
      resourceIdentifier: targetProfile.studentId || targetProfile.employeeId,
    },
    outcome: 'success',
    metadata: {
      targetEmail: targetUser.email,
      targetRole: targetUser.role,
    },
    request,
  });
};

/**
 * Log account activation
 */
export const logAccountActivated = async (user, request) => {
  return createAuditLog({
    actor: {
      userId: user.userId || user._id,
      role: user.role,
      email: user.email,
    },
    action: 'account.activated',
    target: {
      resourceType: 'user',
      resourceId: user._id,
    },
    outcome: 'success',
    request,
  });
};

/**
 * Log logout
 */
export const logLogout = async (user, request) => {
  return createAuditLog({
    actor: {
      userId: user.userId || user._id,
      role: user.role,
      email: user.email,
    },
    action: 'logout',
    outcome: 'success',
    request,
  });
};
