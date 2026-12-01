import mongoose from 'mongoose';

/**
 * User Schema
 * Stores authentication identity, role, and account status
 * Following blueprint Section 9.1
 */
const userSchema = new mongoose.Schema(
  {
    // Authentication
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },

    password: {
      type: String,
      required: function () {
        return this.accountStatus !== 'pending_activation';
      },
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, // Never include password in queries by default
    },

    // Role and status
    role: {
      type: String,
      enum: ['admin', 'faculty', 'student'],
      required: [true, 'Role is required'],
    },

    accountStatus: {
      type: String,
      enum: ['pending_activation', 'active', 'suspended', 'deactivated'],
      default: 'pending_activation',
    },

    // Profile reference (polymorphic)
    profileId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: 'role',
    },

    // Security metadata
    lastLogin: {
      type: Date,
    },

    failedLoginAttempts: {
      type: Number,
      default: 0,
    },

    accountLockedUntil: {
      type: Date,
    },

    passwordChangedAt: {
      type: Date,
    },

    // Activation tracking
    activatedAt: {
      type: Date,
    },
  },
  {
    timestamps: true, // createdAt, updatedAt
  }
);

// Indexes for performance and uniqueness
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1 });
userSchema.index({ accountStatus: 1 });
userSchema.index({ profileId: 1 });

/**
 * Instance method: Check if account is locked
 */
userSchema.methods.isAccountLocked = function () {
  return this.accountLockedUntil && this.accountLockedUntil > Date.now();
};

/**
 * Instance method: Check if account can login
 */
userSchema.methods.canLogin = function () {
  return (
    this.accountStatus === 'active' &&
    !this.isAccountLocked()
  );
};

/**
 * Prevent password from being returned in JSON
 */
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  delete user.failedLoginAttempts;
  delete user.accountLockedUntil;
  return user;
};

const User = mongoose.model('User', userSchema);

export default User;
