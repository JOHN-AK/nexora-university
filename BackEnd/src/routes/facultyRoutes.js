import express from 'express';
import * as facultyController from '../controllers/facultyController.js';
import { authenticate, authorizeRoles, authorizePermission } from '../middleware/auth.js';
import { PERMISSIONS } from '../config/permissions.js';

const router = express.Router();

router.use(authenticate);

// 1. Fixed routes: Own profile & actions (registered BEFORE :id route)
router.get('/me', facultyController.getMyProfile);
router.post('/:id/resend-invitation', authorizeRoles('admin'), authorizePermission(PERMISSIONS.FACULTY_CREATE), facultyController.resendFacultyInvitation);

// 2. Collection routes
router.get(
  '/',
  authorizePermission(PERMISSIONS.FACULTY_READ),
  facultyController.listFaculty
);

router.post(
  '/',
  authorizeRoles('admin'),
  authorizePermission(PERMISSIONS.FACULTY_CREATE),
  facultyController.createFaculty
);

// 3. Parameter routes
router.get(
  '/:id',
  authorizePermission(PERMISSIONS.FACULTY_READ),
  facultyController.getFacultyById
);

router.delete(
  '/:id',
  authorizeRoles('admin'),
  authorizePermission(PERMISSIONS.FACULTY_DEACTIVATE),
  facultyController.deactivateFaculty
);

export default router;
