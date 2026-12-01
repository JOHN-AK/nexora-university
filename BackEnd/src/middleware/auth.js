import { verifyAccessToken } from '../utils/token.js';
import { unauthorizedResponse, forbiddenResponse, serverErrorResponse } from '../utils/response.js';
import User from '../models/User.js';
import Session from '../models/Session.js';
import { hasPermission } from '../config/permissions.js';

/**
 * Authentication and Authorization Middleware
 * Enforces session liveness, access token validation, and RBAC/ABAC
 */

export const authenticate = async (req, res, next) => {
  try {
    let token = null;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }

    if (!token && req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return unauthorizedResponse(res, 'Access token required');
    }

    const decoded = verifyAccessToken(token);

    // Verify Master Session liveness (Fail closed if database unavailable)
    if (!decoded.sessionId) {
      return unauthorizedResponse(res, 'Invalid access token structure');
    }

    const masterSession = await Session.findOne({
      sessionId: decoded.sessionId,
      status: 'active',
      expiresAt: { $gt: new Date() },
    });

    if (!masterSession) {
      return unauthorizedResponse(res, 'Session expired or revoked');
    }

    const user = await User.findById(decoded.userId).select('+password');

    if (!user) {
      return unauthorizedResponse(res, 'User not found');
    }

    if (!user.canLogin()) {
      return forbiddenResponse(res, 'Account is not active');
    }

    if (user.passwordChangedAt && decoded.iat) {
      const passwordChangedTimestamp = Math.floor(user.passwordChangedAt.getTime() / 1000);
      if (decoded.iat < passwordChangedTimestamp) {
        return unauthorizedResponse(res, 'Password changed. Please login again');
      }
    }

    req.user = {
      userId: user._id,
      role: user.role,
      email: user.email,
      profileId: user.profileId,
      accountStatus: user.accountStatus,
      sessionId: decoded.sessionId,
    };

    next();
  } catch (error) {
    if (error.message.includes('expired')) {
      return unauthorizedResponse(res, 'Access token expired');
    }
    if (error.message.includes('Invalid')) {
      return unauthorizedResponse(res, 'Invalid access token');
    }
    return serverErrorResponse(res, error);
  }
};

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return unauthorizedResponse(res, 'Authentication required');
    }

    if (!allowedRoles.includes(req.user.role)) {
      return forbiddenResponse(res, 'You do not have permission to perform this action');
    }

    next();
  };
};

export const authorizePermission = (requiredPermission) => {
  return (req, res, next) => {
    if (!req.user) {
      return unauthorizedResponse(res, 'Authentication required');
    }

    if (!hasPermission(req.user.role, requiredPermission)) {
      return forbiddenResponse(res, 'You do not have permission to perform this action');
    }

    next();
  };
};

export const optionalAuth = async (req, res, next) => {
  try {
    let token = null;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }

    if (!token && req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (token) {
      try {
        const decoded = verifyAccessToken(token);
        if (decoded.sessionId) {
          const masterSession = await Session.findOne({
            sessionId: decoded.sessionId,
            status: 'active',
            expiresAt: { $gt: new Date() },
          });
          if (masterSession) {
            const user = await User.findById(decoded.userId);
            if (user && user.canLogin()) {
              req.user = {
                userId: user._id,
                role: user.role,
                email: user.email,
                profileId: user.profileId,
                accountStatus: user.accountStatus,
                sessionId: decoded.sessionId,
              };
            }
          }
        }
      } catch (error) {
        // Token invalid or expired, continue without user
      }
    }

    next();
  } catch (error) {
    next();
  }
};
