import mongoose from 'mongoose';
import Examination from '../models/Examination.js';
import Course from '../models/Course.js';
import Department from '../models/Department.js';
import Subject from '../models/Subject.js';
import Faculty from '../models/Faculty.js';
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  validationErrorResponse,
  serverErrorResponse,
} from '../utils/response.js';
import { createAuditLog } from '../services/auditService.js';

/**
 * Helper to convert HH:MM to total minutes for comparison
 */
const timeToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

/**
 * Create Examination (Admin only)
 * Extended for Phase 1: Subject association, semester, timing, location validation
 */
export const createExamination = async (req, res) => {
  try {
    const {
      examName,
      examType,
      courseId,
      departmentId,
      subjectId,
      semester,
      examDate,
      startTime,
      endTime,
      reportingTime,
      duration,
      location,
      academicSession,
      maxMarks,
      passingMarks,
      description,
    } = req.body;

    if (!examName || !examType || !courseId || !examDate || maxMarks === undefined || passingMarks === undefined) {
      return validationErrorResponse(res, [
        { field: 'required', message: 'examName, examType, courseId, examDate, maxMarks, and passingMarks are required' },
      ]);
    }

    if (Number(passingMarks) > Number(maxMarks)) {
      return errorResponse(res, 400, 'Passing marks cannot exceed maximum marks', 'INVALID_MARKS');
    }

    // Validate times if provided
    if (startTime && endTime) {
      const startMin = timeToMinutes(startTime);
      const endMin = timeToMinutes(endTime);
      if (endMin <= startMin) {
        return errorResponse(res, 400, 'End time must be later than start time', 'INVALID_TIMING');
      }
    }

    if (startTime && reportingTime) {
      const startMin = timeToMinutes(startTime);
      const repMin = timeToMinutes(reportingTime);
      if (repMin > startMin) {
        return errorResponse(res, 400, 'Reporting time cannot be later than start time', 'INVALID_TIMING');
      }
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return notFoundResponse(res, 'Course');
    }

    const deptId = departmentId || course.department;
    const department = await Department.findById(deptId);
    if (!department) {
      return notFoundResponse(res, 'Department');
    }

    let subjId = subjectId;
    if (subjectId) {
      const subject = await Subject.findById(subjectId);
      if (!subject) {
        return notFoundResponse(res, 'Subject');
      }
    }

    const exam = await Examination.create({
      examName,
      examType,
      course: courseId,
      department: deptId,
      subject: subjId || undefined,
      semester: semester ? Number(semester) : 1,
      examDate: new Date(examDate),
      startTime: startTime || '09:00',
      endTime: endTime || '12:00',
      reportingTime: reportingTime || '08:30',
      duration: duration ? Number(duration) : 180,
      location,
      academicSession: academicSession || '2026-2027',
      maxMarks: Number(maxMarks),
      passingMarks: Number(passingMarks),
      description,
    });

    const populated = await Examination.findById(exam._id)
      .populate('course', 'courseCode name')
      .populate('department', 'departmentCode name')
      .populate('subject', 'subjectCode name');

    await createAuditLog({
      actor: {
        userId: req.user.userId,
        role: req.user.role,
        email: req.user.email,
      },
      action: 'account.created',
      target: {
        resourceType: 'examination',
        resourceId: exam._id,
        resourceIdentifier: exam.examName,
      },
      outcome: 'success',
      request: req,
    });

    return successResponse(res, 201, 'Examination created successfully', populated);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * List Examinations (Faculty see only exams matching their department)
 */
export const listExaminations = async (req, res) => {
  try {
    const { courseId, departmentId, subjectId, semester, examType, isPublished } = req.query;
    const filter = { isActive: true };

    if (courseId) filter.course = courseId;
    if (departmentId) filter.department = departmentId;
    if (subjectId) filter.subject = subjectId;
    if (semester) filter.semester = Number(semester);
    if (examType) filter.examType = examType;
    if (isPublished !== undefined) filter.isPublished = isPublished === 'true';

    // If student, only show published exams
    if (req.user.role === 'student') {
      filter.isPublished = true;
    } else if (req.user.role === 'faculty') {
      // Restrict faculty to examinations matching their assigned department
      const faculty = await Faculty.findOne({ userId: req.user.userId });
      if (!faculty) {
        return notFoundResponse(res, 'Faculty profile');
      }
      filter.department = faculty.department;
    }

    const exams = await Examination.find(filter)
      .populate('course', 'courseCode name')
      .populate('department', 'departmentCode name')
      .populate('subject', 'subjectCode name')
      .sort({ examDate: -1 });

    return successResponse(res, 200, 'Examinations retrieved', exams);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Get Examination by ID
 */
export const getExaminationById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid examination ID format', 'INVALID_ID');
    }

    const exam = await Examination.findById(id)
      .populate('course', 'courseCode name')
      .populate('department', 'departmentCode name')
      .populate('subject', 'subjectCode name');

    if (!exam) {
      return notFoundResponse(res, 'Examination');
    }

    return successResponse(res, 200, 'Examination retrieved', exam);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Update Examination (Admin only)
 */
export const updateExamination = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid examination ID format', 'INVALID_ID');
    }

    const exam = await Examination.findById(id);
    if (!exam) {
      return notFoundResponse(res, 'Examination');
    }

    const updates = req.body;
    Object.keys(updates).forEach(key => {
      if (updates[key] !== undefined) {
        exam[key] = updates[key];
      }
    });

    await exam.save();

    const updated = await Examination.findById(id)
      .populate('course', 'courseCode name')
      .populate('department', 'departmentCode name')
      .populate('subject', 'subjectCode name');

    return successResponse(res, 200, 'Examination updated successfully', updated);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};
