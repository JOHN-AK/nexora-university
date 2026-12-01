import express from 'express';
import * as timetableController from '../controllers/timetableController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

// List timetable (role-filtered in controller for admin, faculty, student)
router.get('/', timetableController.listTimetable);

// Classrooms
router.get('/classrooms', timetableController.listClassrooms);
router.post('/classrooms', authorizeRoles('admin'), timetableController.createClassroom);

// Admin only timetable scheduling operations
router.post('/', authorizeRoles('admin'), timetableController.createTimetableEntry);
router.put('/:id', authorizeRoles('admin'), timetableController.updateTimetableEntry);
router.delete('/:id', authorizeRoles('admin'), timetableController.deleteTimetableEntry);

export default router;
