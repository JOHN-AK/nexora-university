import mongoose from 'mongoose';

/**
 * Invitation/Token Schema
 * Stores hashed activation and password reset tokens
 * Following blueprint Section 6.1 and 6.3
 */
const invitationSchema = new mongoose.Schema(
  {
    // Associated user
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Token type
    type: {
      type: String,
      enum: ['activation', 'password_reset'],
      required: true,
    },

    // Hashed token (never store plaintext)
    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },

    // Token metadata
    expiresAt: {
      type: Date,
      required: true,
    },

    used: {
      type: Boolean,
      default: false,
    },

    usedAt: {
      type: Date,
    },

    // IP and user agent for security tracking
    requestedFrom: {
      ipAddress: String,
      userAgent: String,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
invitationSchema.index({ tokenHash: 1 }, { unique: true });
invitationSchema.index({ userId: 1, type: 1 });
invitationSchema.index({ expiresAt: 1 }); // For automatic cleanup
invitationSchema.index({ used: 1 });

// Auto-delete expired tokens after 30 days
invitationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

const Invitation = mongoose.model('Invitation', invitationSchema);

export default Invitation;
