import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import config from '../config/env.js';

/**
 * JWT Token utilities
 * Following blueprint Section 6.2 - authentication and session management
 */

/**
 * Generate access token (short-lived)
 * @param {Object} payload - Token payload { userId, role, email }
 * @returns {string} - JWT access token
 */
export const generateAccessToken = (payload) => {
  return jwt.sign(payload, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessExpiry,
  });
};

/**
 * Generate refresh token (long-lived)
 * @param {Object} payload - Token payload { userId }
 * @returns {string} - JWT refresh token
 */
export const generateRefreshToken = (payload) => {
  return jwt.sign({ ...payload, jti: crypto.randomBytes(16).toString('hex') }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiry,
  });
};

/**
 * Verify access token
 * @param {string} token - JWT access token
 * @returns {Object} - Decoded token payload
 * @throws {Error} - If token is invalid or expired
 */
export const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.accessSecret);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Access token expired');
    }
    throw new Error('Invalid access token');
  }
};

/**
 * Verify refresh token
 * @param {string} token - JWT refresh token
 * @returns {Object} - Decoded token payload
 * @throws {Error} - If token is invalid or expired
 */
export const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.refreshSecret);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Refresh token expired');
    }
    throw new Error('Invalid refresh token');
  }
};

/**
 * Generate random token for activation/reset
 * @returns {string} - Cryptographically secure random token
 */
export const generateSecureToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Hash token for secure storage
 * @param {string} token - Plain token
 * @returns {string} - SHA256 hash of token
 */
export const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

/**
 * Generate token family ID for refresh token rotation
 * @returns {string} - Unique family ID
 */
export const generateTokenFamily = () => {
  return crypto.randomBytes(16).toString('hex');
};
