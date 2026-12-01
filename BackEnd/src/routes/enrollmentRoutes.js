import express from 'express';
import * as enrollmentController from '../controllers/enrollmentController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

// Student enrollment endpoints
router.get('/enrollments/me', enrollmentController.getMyEnrollment);
router.post('/enrollments/submit', enrollmentController.submitEnrollment);

// Admin / Faculty enrollment inspection endpoints
router.get('/enrollments', authorizeRoles('admin', 'faculty'), enrollmentController.listEnrollments);

export default router;
