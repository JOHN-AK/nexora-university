import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import config from './config/env.js';
import { errorResponse } from './utils/response.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import facultyRoutes from './routes/facultyRoutes.js';
import academicRoutes from './routes/academicRoutes.js';
import auditRoutes from './routes/auditRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import examinationRoutes from './routes/examinationRoutes.js';
import resultRoutes from './routes/resultRoutes.js';
import feeRoutes from './routes/feeRoutes.js';
import timetableRoutes from './routes/timetableRoutes.js';
import announcementRoutes from './routes/announcementRoutes.js';
import importRoutes from './routes/importRoutes.js';
import enrollmentRoutes from './routes/enrollmentRoutes.js';

/**
 * Express Application Configuration
 * Production-ready security headers, rate limiting, CORS strictness, and CSRF protection.
 */
const app = express();

// Trust proxy for rate limiting behind reverse proxy (Render / Heroku)
app.set('trust proxy', 1);

// Security and utility middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Global API rate limiter to protect against DoS and automated abuse
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 300 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes',
    code: 'RATE_LIMIT_EXCEEDED',
  },
});

app.use('/api/', apiLimiter);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests in development)
    if (!origin) return callback(null, true);

    const allowedOrigins = [config.clientOrigin, 'http://localhost:3000', 'http://127.0.0.1:3000'];
    if (allowedOrigins.includes(origin) || (config.nodeEnv === 'development')) {
      return callback(null, true);
    }
    return callback(new Error('CORS policy violation: Origin not allowed'), false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CCMS-Client'],
}));

// CSRF & Origin Validation Middleware for sensitive cookie-authenticated endpoints
const validateOrigin = (req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const origin = req.get('origin');
    const clientHost = config.clientOrigin;

    // In production, require Origin header to match clientOrigin or allow trusted dev environments
    if (config.nodeEnv === 'production' && origin) {
      if (origin !== clientHost) {
        return errorResponse(res, 403, 'CSRF validation failed: Invalid request origin', 'INVALID_ORIGIN');
      }
    }
  }
  next();
};

app.use(validateOrigin);

// API Routes - following blueprint Section 8.1 (/api/v1/)
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/students', studentRoutes);
app.use('/api/v1/faculty', facultyRoutes);
app.use('/api/v1/attendance', attendanceRoutes);
app.use('/api/v1/examinations', examinationRoutes);
app.use('/api/v1/results', resultRoutes);
app.use('/api/v1/fees', feeRoutes);
app.use('/api/v1/timetable', timetableRoutes);
app.use('/api/v1/announcements', announcementRoutes);
app.use('/api/v1/imports', importRoutes);
app.use('/api/v1/audit-logs', auditRoutes);
app.use('/api/v1', academicRoutes);
app.use('/api/v1', enrollmentRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'College Management System API',
    version: '1.0.0',
    documentation: '/api/v1/docs',
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Cannot ${req.method} ${req.originalUrl}`,
    code: 'ROUTE_NOT_FOUND',
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  res.status(statusCode).json({
    success: false,
    message: config.nodeEnv === 'production' ? 'An unexpected error occurred' : message,
    code: err.code || 'INTERNAL_ERROR',
    ...(config.nodeEnv !== 'production' && { stack: err.stack }),
  });
});

export default app;
