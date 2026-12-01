import express from 'express';
import mongoose from 'mongoose';
import { successResponse } from '../utils/response.js';

const router = express.Router();

/**
 * Health check endpoint
 * Following blueprint Section 16 - Phase 1 requirements
 */
router.get('/', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';

  return successResponse(res, 200, 'System operational', {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: {
      status: dbStatus,
      name: mongoose.connection.name,
    },
    environment: process.env.NODE_ENV,
  });
});

export default router;
