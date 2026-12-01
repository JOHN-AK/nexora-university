import express from 'express';
import * as attendanceController from '../controllers/attendanceController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.get('/', attendanceController.listAttendance);
router.post('/', authorizeRoles('admin', 'faculty'), attendanceController.markAttendance);
router.get('/faculty-courses', authorizeRoles('admin', 'faculty'), attendanceController.getFacultyCourses);

export default router;
