import express from 'express';
import AuditLog from '../models/AuditLog.js';
import { authenticate, authorizeRoles, authorizePermission } from '../middleware/auth.js';
import { PERMISSIONS } from '../config/permissions.js';
import { successResponse, serverErrorResponse, notFoundResponse, errorResponse } from '../utils/response.js';

const router = express.Router();

router.use(authenticate);

/**
 * GET /api/v1/audit-logs
 * Authorized security administrators only
 */
router.get(
  '/',
  authorizeRoles('admin'),
  authorizePermission(PERMISSIONS.AUDIT_LOGS_READ),
  async (req, res) => {
    try {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 25));
      const skip = (page - 1) * limit;

      const filter = {};
      if (req.query.action) filter.action = req.query.action;
      if (req.query.role) filter['actor.role'] = req.query.role;
      if (req.query.resourceType) filter['target.resourceType'] = req.query.resourceType;
      if (req.query.outcome) filter.outcome = req.query.outcome;

      if (req.query.startDate || req.query.endDate) {
        filter.timestamp = {};
        if (req.query.startDate) filter.timestamp.$gte = new Date(req.query.startDate);
        if (req.query.endDate) filter.timestamp.$lte = new Date(req.query.endDate);
      }

      const [logs, total] = await Promise.all([
        AuditLog.find(filter)
          .sort({ timestamp: -1 })
          .skip(skip)
          .limit(limit),
        AuditLog.countDocuments(filter),
      ]);

      return successResponse(res, 200, 'Audit logs retrieved', {
        logs,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      return serverErrorResponse(res, error);
    }
  }
);

/**
 * GET /api/v1/audit-logs/dashboard/summary
 * Security metrics & dashboard overview for admins
 */
router.get(
  '/dashboard/summary',
  authorizeRoles('admin'),
  authorizePermission(PERMISSIONS.AUDIT_LOGS_READ),
  async (req, res) => {
    try {
      const now = new Date();
      const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      const [
        totalEvents,
        successLogins,
        failedLogins,
        unauthorizedAttempts,
        sessionRevocations,
        recentEvents,
      ] = await Promise.all([
        AuditLog.countDocuments({}),
        AuditLog.countDocuments({ action: 'login.success' }),
        AuditLog.countDocuments({ action: 'login.failure' }),
        AuditLog.countDocuments({ outcome: 'failure' }),
        AuditLog.countDocuments({ action: 'session.revoked' }),
        AuditLog.find({}).sort({ timestamp: -1 }).limit(10),
      ]);

      return successResponse(res, 200, 'Security summary retrieved', {
        metrics: {
          totalEvents,
          successLogins,
          failedLogins,
          unauthorizedAttempts,
          sessionRevocations,
        },
        recentEvents,
      });
    } catch (error) {
      return serverErrorResponse(res, error);
    }
  }
);

/**
 * GET /api/v1/audit-logs/:id
 * Get single audit log entry details
 */
router.get(
  '/:id',
  authorizeRoles('admin'),
  authorizePermission(PERMISSIONS.AUDIT_LOGS_READ),
  async (req, res) => {
    try {
      const { id } = req.params;
      if (!req.app.get('mongoose').Types.ObjectId.isValid && !mongoose.Types.ObjectId.isValid(id)) {
        return errorResponse(res, 400, 'Invalid audit log ID format', 'INVALID_ID');
      }

      const log = await AuditLog.findById(id);
      if (!log) {
        return notFoundResponse(res, 'Audit log record');
      }

      return successResponse(res, 200, 'Audit log details retrieved', log);
    } catch (error) {
      return serverErrorResponse(res, error);
    }
  }
);

export default router;
