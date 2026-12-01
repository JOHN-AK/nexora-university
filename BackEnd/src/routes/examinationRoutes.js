import express from 'express';
import * as examinationController from '../controllers/examinationController.js';
import * as examinationTimetableController from '../controllers/examinationTimetableController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

// Student personalized timetable route (registered BEFORE parameter routes)
router.get('/my-timetable', examinationTimetableController.getMyExaminationTimetable);

// All roles can view exams
router.get('/', examinationController.listExaminations);
router.get('/:id', examinationController.getExaminationById);

// Admin only operations
router.post('/', authorizeRoles('admin'), examinationController.createExamination);
router.put('/:id', authorizeRoles('admin'), examinationController.updateExamination);

export default router;
