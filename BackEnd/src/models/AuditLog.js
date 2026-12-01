import mongoose from 'mongoose';

/**
 * Audit Log Schema
 * Security and important business activity tracking
 * Following blueprint Section 13.1
 */
const auditLogSchema = new mongoose.Schema(
  {
    // Actor (who performed the action)
    actor: {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      role: {
        type: String,
        enum: ['admin', 'faculty', 'student', 'system'],
        required: true,
      },
      email: {
        type: String,
        required: true,
      },
    },

    // Action performed
    action: {
      type: String,
      required: true,
      enum: [
        'login.success',
        'login.failure',
        'logout',
        'session.revoked',
        'account.created',
        'account.activated',
        'account.suspended',
        'account.deactivated',
        'account.updated',
        'import.uploaded',
        'import.committed',
        'import.failed',
        'role.changed',
        'permission.changed',
        'attendance.created',
        'attendance.corrected',
        'result.entered',
        'result.updated',
        'result.published',
        'fee.created',
        'fee.updated',
        'payment.verified',
        'timetable.created',
        'timetable.updated',
        'timetable.deleted',
        'announcement.created',
        'announcement.updated',
        'announcement.deleted',
        'enrollment.submitted',
      ],
    },

    // Target resource
    target: {
      resourceType: {
        type: String,
        enum: ['user', 'student', 'faculty', 'department', 'course', 'attendance', 'result', 'examination', 'fee', 'timetable', 'announcement', 'import', 'permission', 'enrollment'],
      },
      resourceId: {
        type: mongoose.Schema.Types.ObjectId,
      },
      resourceIdentifier: String, // e.g., studentId, employeeId
    },

    // Outcome
    outcome: {
      type: String,
      enum: ['success', 'failure', 'partial'],
      required: true,
    },

    // Additional context
    metadata: {
      type: mongoose.Schema.Types.Mixed,
    },

    // Request context
    ipAddress: String,
    userAgent: String,

    // Timestamp (indexed for querying)
    timestamp: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  {
    timestamps: false, // We use custom timestamp field
  }
);

// Indexes for efficient querying
auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ 'actor.userId': 1, timestamp: -1 });
auditLogSchema.index({ action: 1, timestamp: -1 });
auditLogSchema.index({ 'target.resourceType': 1, 'target.resourceId': 1 });
auditLogSchema.index({ outcome: 1, timestamp: -1 });

// Prevent modification of audit logs
auditLogSchema.pre('findOneAndUpdate', function (next) {
  next(new Error('Audit logs cannot be modified'));
});

auditLogSchema.pre('updateOne', function (next) {
  next(new Error('Audit logs cannot be modified'));
});

auditLogSchema.pre('updateMany', function (next) {
  next(new Error('Audit logs cannot be modified'));
});

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

export default AuditLog;
