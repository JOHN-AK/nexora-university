import express from 'express';
import * as academicController from '../controllers/academicController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Allow authenticated users to view departments & courses
router.get('/departments', authenticate, academicController.listDepartments);
router.post('/departments', authenticate, authorizeRoles('admin'), academicController.createDepartment);
router.patch('/departments/:id', authenticate, authorizeRoles('admin'), academicController.updateDepartment);

router.get('/courses', authenticate, academicController.listCourses);
router.post('/courses', authenticate, authorizeRoles('admin'), academicController.createCourse);

// Subject routes
router.get('/subjects', authenticate, academicController.listSubjects);
router.get('/subjects/:id', authenticate, academicController.getSubjectById);
router.post('/subjects', authenticate, authorizeRoles('admin'), academicController.createSubject);
router.patch('/subjects/:id', authenticate, authorizeRoles('admin'), academicController.updateSubject);
router.patch('/subjects/:id/toggle-active', authenticate, authorizeRoles('admin'), academicController.toggleSubjectActive);

export default router;
