import mongoose from 'mongoose';
import User from '../models/User.js';
import RefreshToken from '../models/RefreshToken.js';
import Session from '../models/Session.js';
import Invitation from '../models/Invitation.js';
import { comparePassword, hashPassword, validatePasswordStrength } from '../utils/password.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  generateTokenFamily,
  hashToken,
  generateSecureToken,
} from '../utils/token.js';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  validationErrorResponse,
  serverErrorResponse,
} from '../utils/response.js';
import {
  logLoginSuccess,
  logLoginFailure,
  logAccountActivated,
  logLogout,
} from '../services/auditService.js';
import config from '../config/env.js';

/**
 * Common Login
 * Creates master Session and token family
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return validationErrorResponse(res, [
        { field: 'email', message: 'Email is required' },
        { field: 'password', message: 'Password is required' },
      ]);
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      await logLoginFailure(email, 'User not found', req);
      return unauthorizedResponse(res, 'Invalid credentials');
    }

    if (user.accountStatus === 'pending_activation') {
      return errorResponse(
        res,
        403,
        'Account pending activation. Please check your email.',
        'ACCOUNT_PENDING_ACTIVATION'
      );
    }

    if (user.accountStatus === 'suspended' || user.accountStatus === 'deactivated') {
      await logLoginFailure(email, `Account ${user.accountStatus}`, req);
      return unauthorizedResponse(res, 'Invalid credentials');
    }

    if (user.isAccountLocked()) {
      await logLoginFailure(email, 'Account locked', req);
      return errorResponse(
        res,
        423,
        'Account temporarily locked due to multiple failed attempts. Try again later.',
        'ACCOUNT_LOCKED'
      );
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= config.rateLimit.loginMaxAttempts) {
        user.accountLockedUntil = new Date(Date.now() + 30 * 60 * 1000);
      }
      await user.save();
      await logLoginFailure(email, 'Invalid password', req);
      return unauthorizedResponse(res, 'Invalid credentials');
    }

    user.failedLoginAttempts = 0;
    user.accountLockedUntil = undefined;
    user.lastLogin = new Date();
    await user.save();

    // Create Master Session
    const sessionId = generateSecureToken();
    const sessionExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await Session.create({
      sessionId,
      userId: user._id,
      status: 'active',
      expiresAt: sessionExpiresAt,
      device: {
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      },
    });

    // Generate tokens
    const tokenFamily = generateTokenFamily();
    const accessToken = generateAccessToken({
      userId: user._id,
      role: user.role,
      email: user.email,
      sessionId,
    });
    const refreshToken = generateRefreshToken({ userId: user._id });

    // Store refresh token
    await RefreshToken.create({
      userId: user._id,
      sessionId,
      tokenHash: hashToken(refreshToken),
      expiresAt: sessionExpiresAt,
      tokenFamily,
      device: {
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      },
    });

    res.cookie('refreshToken', refreshToken, config.cookie);
    await logLoginSuccess(user, req);

    let profileData = null;
    if (user.role === 'student') {
      const Student = (await import('../models/Student.js')).default;
      profileData = await Student.findById(user.profileId).populate('department course');
    } else if (user.role === 'faculty') {
      const Faculty = (await import('../models/Faculty.js')).default;
      profileData = await Faculty.findById(user.profileId).populate('department');
    }

    return successResponse(res, 200, 'Login successful', {
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        accountStatus: user.accountStatus,
        profile: profileData,
      },
      accessToken,
    });
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Refresh Access Token with Strict Atomic Rotation
 */
export const refreshToken = async (req, res) => {
  const rawToken = req.cookies?.refreshToken || req.body.refreshToken;
  if (!rawToken) {
    return unauthorizedResponse(res, 'Refresh token required');
  }

  const tokenHash = hashToken(rawToken);
  const maxRetries = 3;
  let attempt = 0;

  while (attempt < maxRetries) {
    attempt++;
    const dbSession = await mongoose.startSession();
    try {
      dbSession.startTransaction();

      const storedToken = await RefreshToken.findOne({ tokenHash }).session(dbSession);
      if (!storedToken) {
        await dbSession.abortTransaction();
        dbSession.endSession();
        return unauthorizedResponse(res, 'Invalid refresh token');
      }

      if (storedToken.expiresAt < new Date()) {
        await dbSession.abortTransaction();
        dbSession.endSession();
        return unauthorizedResponse(res, 'Refresh token expired. Please login again.');
      }

      const masterSession = await Session.findOne({
        sessionId: storedToken.sessionId,
        status: 'active',
        expiresAt: { $gt: new Date() },
      }).session(dbSession);

      if (!masterSession) {
        await dbSession.abortTransaction();
        dbSession.endSession();
        return unauthorizedResponse(res, 'Session expired or revoked');
      }

      const user = await User.findById(storedToken.userId).session(dbSession);
      if (!user || !user.canLogin()) {
        await dbSession.abortTransaction();
        dbSession.endSession();
        return unauthorizedResponse(res, 'User inactive or unauthorized');
      }

      // Reuse detection
      if (storedToken.isRevoked) {
        await RefreshToken.updateMany(
          { tokenFamily: storedToken.tokenFamily, isRevoked: false },
          { $set: { isRevoked: true, revokedAt: new Date() } },
          { session: dbSession }
        );
        await Session.updateOne(
          { sessionId: storedToken.sessionId, status: 'active' },
          { $set: { status: 'revoked', revokedAt: new Date(), revocationReason: 'TOKEN_REUSE_DETECTED' } },
          { session: dbSession }
        );
        await dbSession.commitTransaction();
        dbSession.endSession();
        return unauthorizedResponse(res, 'Token reuse detected. Session terminated.');
      }

      const updateResult = await RefreshToken.updateOne(
        { _id: storedToken._id, isRevoked: false },
        { $set: { isRevoked: true, revokedAt: new Date() } },
        { session: dbSession }
      );

      if (updateResult.modifiedCount !== 1) {
        await dbSession.abortTransaction();
        dbSession.endSession();
        return unauthorizedResponse(res, 'Concurrent rotation conflict. Please retry.');
      }

      const newAccessToken = generateAccessToken({
        userId: user._id,
        role: user.role,
        email: user.email,
        sessionId: storedToken.sessionId,
      });
      const newRefreshToken = generateRefreshToken({ userId: user._id });
      const newTokenHash = hashToken(newRefreshToken);

      await RefreshToken.create([{
        userId: user._id,
        sessionId: storedToken.sessionId,
        tokenHash: newTokenHash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        tokenFamily: storedToken.tokenFamily,
        device: {
          ipAddress: req.ip,
          userAgent: req.get('user-agent'),
        },
      }], { session: dbSession });

      await dbSession.commitTransaction();
      dbSession.endSession();

      res.cookie('refreshToken', newRefreshToken, config.cookie);
      return successResponse(res, 200, 'Token refreshed', {
        accessToken: newAccessToken,
      });

    } catch (error) {
      if (dbSession.inTransaction()) {
        await dbSession.abortTransaction();
      }
      dbSession.endSession();

      if (error.hasErrorLabel && error.hasErrorLabel('TransientTransactionError') && attempt < maxRetries) {
        continue;
      }

      if (error.message && error.message.includes('UnknownCommitResult')) {
        console.error('[Critical]: Unknown transaction commit result during refresh rotation. Failing closed.');
        return res.status(503).json({ success: false, message: 'Authentication service temporarily unavailable. Please retry.' });
      }

      if (error.code === 11000) {
        return unauthorizedResponse(res, 'Token collision detected. Please retry.');
      }

      if (error.message && error.message.includes('expired')) {
        return unauthorizedResponse(res, 'Refresh token expired. Please login again.');
      }

      return serverErrorResponse(res, error);
    }
  }

  return res.status(503).json({ success: false, message: 'Service temporarily busy. Please retry.' });
};

/**
 * Logout
 * Revokes master Session and token family
 */
export const logout = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;

    if (token) {
      const tokenHash = hashToken(token);
      const storedToken = await RefreshToken.findOne({ tokenHash });
      if (storedToken) {
        await Session.updateOne(
          { sessionId: storedToken.sessionId, status: 'active' },
          { $set: { status: 'revoked', revokedAt: new Date(), revocationReason: 'USER_LOGOUT' } }
        );
        await RefreshToken.updateMany(
          { tokenFamily: storedToken.tokenFamily, isRevoked: false },
          { $set: { isRevoked: true, revokedAt: new Date() } }
        );
      }
    }

    if (req.user?.sessionId) {
      await Session.updateOne(
        { sessionId: req.user.sessionId, status: 'active' },
        { $set: { status: 'revoked', revokedAt: new Date(), revocationReason: 'USER_LOGOUT' } }
      );
      await RefreshToken.updateMany(
        { sessionId: req.user.sessionId, isRevoked: false },
        { $set: { isRevoked: true, revokedAt: new Date() } }
      );
    }

    res.clearCookie('refreshToken', config.cookie);

    if (req.user) {
      await logLogout(req.user, req);
    }

    return successResponse(res, 200, 'Logged out successfully');
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user || !user.canLogin()) {
      return unauthorizedResponse(res, 'User not found or inactive');
    }

    let profileData = null;
    if (user.role === 'student') {
      const Student = (await import('../models/Student.js')).default;
      profileData = await Student.findById(user.profileId).populate('department course');
    } else if (user.role === 'faculty') {
      const Faculty = (await import('../models/Faculty.js')).default;
      profileData = await Faculty.findById(user.profileId).populate('department');
    }

    return successResponse(res, 200, 'User profile retrieved', {
      id: user._id,
      email: user.email,
      role: user.role,
      accountStatus: user.accountStatus,
      profile: profileData,
    });
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

export const activateAccount = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return validationErrorResponse(res, [
        { field: 'token', message: 'Activation token is required' },
        { field: 'password', message: 'Password is required' },
      ]);
    }

    const passwordValidation = validatePasswordStrength(password);
    if (!passwordValidation.valid) {
      return validationErrorResponse(
        res,
        passwordValidation.errors.map(err => ({ field: 'password', message: err }))
      );
    }

    const tokenHash = hashToken(token);
    const invitation = await Invitation.findOne({
      tokenHash,
      type: 'activation',
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!invitation) {
      return errorResponse(
        res,
        400,
        'Invalid or expired activation link',
        'INVALID_TOKEN'
      );
    }

    const user = await User.findById(invitation.userId);

    if (!user) {
      return errorResponse(res, 404, 'User not found', 'NOT_FOUND');
    }

    user.password = await hashPassword(password);
    user.accountStatus = 'active';
    user.activatedAt = new Date();
    user.passwordChangedAt = new Date();
    await user.save();

    invitation.used = true;
    invitation.usedAt = new Date();
    await invitation.save();

    await logAccountActivated(user, req);

    return successResponse(res, 200, 'Account activated successfully. You can now login.');
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return validationErrorResponse(res, [
        { field: 'email', message: 'Email is required' },
      ]);
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (user && user.accountStatus === 'active') {
      const resetToken = generateSecureToken();
      const tokenHash = hashToken(resetToken);

      await Invitation.create({
        userId: user._id,
        type: 'password_reset',
        tokenHash,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        requestedFrom: {
          ipAddress: req.ip,
          userAgent: req.get('user-agent'),
        },
      });

      console.log(`[DEV ONLY] Password reset token for ${email}: ${resetToken}`);
    }

    return successResponse(
      res,
      200,
      'If an account exists with that email, a password reset link has been sent.'
    );
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return validationErrorResponse(res, [
        { field: 'token', message: 'Reset token is required' },
        { field: 'password', message: 'Password is required' },
      ]);
    }

    const passwordValidation = validatePasswordStrength(password);
    if (!passwordValidation.valid) {
      return validationErrorResponse(
        res,
        passwordValidation.errors.map(err => ({ field: 'password', message: err }))
      );
    }

    const tokenHash = hashToken(token);
    const invitation = await Invitation.findOne({
      tokenHash,
      type: 'password_reset',
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!invitation) {
      return errorResponse(
        res,
        400,
        'Invalid or expired reset link',
        'INVALID_TOKEN'
      );
    }

    const user = await User.findById(invitation.userId);

    if (!user) {
      return errorResponse(res, 404, 'User not found', 'NOT_FOUND');
    }

    user.password = await hashPassword(password);
    user.passwordChangedAt = new Date();
    await user.save();

    invitation.used = true;
    invitation.usedAt = new Date();
    await invitation.save();

    await Session.updateMany(
      { userId: user._id, status: 'active' },
      { $set: { status: 'revoked', revokedAt: new Date(), revocationReason: 'PASSWORD_RESET' } }
    );
    await RefreshToken.updateMany(
      { userId: user._id, isRevoked: false },
      { $set: { isRevoked: true, revokedAt: new Date() } }
    );

    return successResponse(res, 200, 'Password reset successfully. Please login with your new password.');
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};
