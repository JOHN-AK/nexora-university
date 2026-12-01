import express from 'express';
import * as resultController from '../controllers/resultController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

// Results listing & course students (accessible to admin and faculty)
router.get('/', resultController.listResults);
router.get('/course-students', authorizeRoles('admin', 'faculty'), resultController.getCourseStudents);

// Operations for admin and faculty mark entry
router.post('/enter', authorizeRoles('admin', 'faculty'), resultController.enterResults);
router.patch('/publish/:examinationId', authorizeRoles('admin'), resultController.publishExaminationResults);

export default router;
