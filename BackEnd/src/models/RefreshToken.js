import mongoose from 'mongoose';

/**
 * Refresh Token Schema
 * Stores refresh tokens for session management and strict rotation
 */
const refreshTokenSchema = new mongoose.Schema(
  {
    // Associated user
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Associated master session
    sessionId: {
      type: String,
      required: true,
    },

    // Hashed refresh token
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

    // Rotation tracking (detect token reuse)
    isRevoked: {
      type: Boolean,
      default: false,
    },

    revokedAt: {
      type: Date,
    },

    // Token family for rotation detection
    tokenFamily: {
      type: String,
      required: true,
    },

    // Session context
    device: {
      ipAddress: String,
      userAgent: String,
    },

    lastUsedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
refreshTokenSchema.index({ tokenHash: 1 }, { unique: true });
refreshTokenSchema.index({ userId: 1 });
refreshTokenSchema.index({ sessionId: 1 });
refreshTokenSchema.index({ tokenFamily: 1 });
refreshTokenSchema.index({ expiresAt: 1 });
refreshTokenSchema.index({ isRevoked: 1 });

// Auto-delete expired tokens after 7 days
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 7 * 24 * 60 * 60 });

const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);

export default RefreshToken;
