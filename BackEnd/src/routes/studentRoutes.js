import express from 'express';
import * as studentController from '../controllers/studentController.js';
import { authenticate, authorizeRoles, authorizePermission } from '../middleware/auth.js';
import { PERMISSIONS } from '../config/permissions.js';

const router = express.Router();

/**
 * Student Routes
 * Following blueprint Section 8.3
 * Guard: All routes require authentication
 */
router.use(authenticate);

// 1. Fixed route: Own profile & actions (registered BEFORE :id route)
router.get('/me', studentController.getMyProfile);
router.post('/:id/resend-invitation', authorizeRoles('admin'), authorizePermission(PERMISSIONS.STUDENTS_CREATE), studentController.resendStudentInvitation);

// 2. Collection routes
router.get(
  '/',
  authorizePermission(PERMISSIONS.STUDENTS_READ),
  studentController.listStudents
);

router.post(
  '/',
  authorizeRoles('admin'),
  authorizePermission(PERMISSIONS.STUDENTS_CREATE),
  studentController.createStudent
);

router.post(
  '/admin/students',
  authorizeRoles('admin'),
  authorizePermission(PERMISSIONS.STUDENTS_CREATE),
  studentController.createStudent
);

// 3. Parameter routes
router.get(
  '/:id',
  authorizePermission(PERMISSIONS.STUDENTS_READ),
  studentController.getStudentById
);

router.delete(
  '/:id',
  authorizeRoles('admin'),
  authorizePermission(PERMISSIONS.STUDENTS_DEACTIVATE),
  studentController.deactivateStudent
);

export default router;
