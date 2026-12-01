import mongoose from 'mongoose';
import Attendance from '../models/Attendance.js';
import Course from '../models/Course.js';
import Faculty from '../models/Faculty.js';
import Student from '../models/Student.js';
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  forbiddenResponse,
  validationErrorResponse,
  serverErrorResponse,
} from '../utils/response.js';
import { createAuditLog } from '../services/auditService.js';

/**
 * Mark Attendance (Bulk or Single)
 */
export const markAttendance = async (req, res) => {
  try {
    const { courseId, date, records } = req.body;
    // records is an array of { studentId, status, remarks }

    if (!courseId || !date || !Array.isArray(records) || records.length === 0) {
      return validationErrorResponse(res, [
        { field: 'required', message: 'courseId, date, and records array are required' },
      ]);
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return notFoundResponse(res, 'Course');
    }

    let faculty = null;
    if (req.user.role === 'faculty') {
      faculty = await Faculty.findOne({ userId: req.user.userId });
      if (!faculty) {
        return notFoundResponse(res, 'Faculty profile');
      }
      // Verify faculty belongs to course department
      if (course.department.toString() !== faculty.department.toString() && req.user.role !== 'admin') {
        return forbiddenResponse(res, 'You are not authorized to mark attendance for courses outside your department');
      }
    } else if (req.user.role === 'admin') {
      // Admin can use any faculty or assign default faculty of department
      faculty = await Faculty.findOne({ department: course.department }) || await Faculty.findOne();
      if (!faculty) {
        return errorResponse(res, 400, 'No faculty available to attribute attendance', 'NO_FACULTY');
      }
    } else {
      return forbiddenResponse(res, 'Unauthorized to mark attendance');
    }

    const attendanceDate = new Date(date);
    attendanceDate.setHours(0, 0, 0, 0);

    const operations = records.map(record => ({
      updateOne: {
        filter: {
          student: record.studentId,
          course: courseId,
          date: attendanceDate,
        },
        update: {
          $set: {
            student: record.studentId,
            course: courseId,
            faculty: faculty._id,
            date: attendanceDate,
            status: record.status || 'present',
            remarks: record.remarks || '',
          },
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(operations);

    await createAuditLog({
      actor: {
        userId: req.user.userId,
        role: req.user.role,
        email: req.user.email,
      },
      action: 'attendance.created',
      target: {
        resourceType: 'attendance',
        resourceId: courseId,
      },
      outcome: 'success',
      metadata: { count: records.length, date: attendanceDate },
      request: req,
    });

    return successResponse(res, 200, 'Attendance recorded successfully', {
      count: records.length,
      date: attendanceDate,
    });
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * List Attendance Records with Filters & Statistics
 */
export const listAttendance = async (req, res) => {
  try {
    const { courseId, studentId, facultyId, startDate, endDate, departmentId } = req.query;
    const filter = {};

    if (courseId) filter.course = courseId;
    if (studentId) filter.student = studentId;
    if (facultyId) filter.faculty = facultyId;

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    if (departmentId) {
      const coursesInDept = await Course.find({ department: departmentId }).select('_id');
      filter.course = { $in: coursesInDept.map(c => c._id) };
    }

    // If student role, restrict to their own attendance
    if (req.user.role === 'student') {
      const student = await Student.findOne({ userId: req.user.userId });
      if (!student) {
        return notFoundResponse(res, 'Student profile');
      }
      filter.student = student._id;
    }

    // If faculty role, restrict to courses in their department
    if (req.user.role === 'faculty') {
      const faculty = await Faculty.findOne({ userId: req.user.userId });
      if (!faculty) {
        return notFoundResponse(res, 'Faculty profile');
      }
      const coursesInFacultyDept = await Course.find({ department: faculty.department }).select('_id');
      const courseIds = coursesInFacultyDept.map(c => c._id);
      if (filter.course) {
        if (!courseIds.some(id => id.toString() === filter.course.toString())) {
          return successResponse(res, 200, 'Attendance records retrieved', { records: [], stats: { total: 0, present: 0, absent: 0, late: 0, percentage: 0 } });
        }
      } else {
        filter.course = { $in: courseIds };
      }
    }

    const attendanceRecords = await Attendance.find(filter)
      .populate('student', 'studentId fullName rollNumber')
      .populate('course', 'courseCode name')
      .populate('faculty', 'fullName employeeId')
      .sort({ date: -1, createdAt: -1 })
      .limit(500);

    // Calculate statistics
    const total = attendanceRecords.length;
    const present = attendanceRecords.filter(r => r.status === 'present').length;
    const absent = attendanceRecords.filter(r => r.status === 'absent').length;
    const late = attendanceRecords.filter(r => r.status === 'late').length;
    const percentage = total > 0 ? Number(((present / total) * 100).toFixed(2)) : 0;

    return successResponse(res, 200, 'Attendance records retrieved', {
      records: attendanceRecords,
      stats: {
        total,
        present,
        absent,
        late,
        percentage,
      },
    });
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Get Courses assigned to / relevant for logged-in faculty
 */
export const getFacultyCourses = async (req, res) => {
  try {
    if (req.user.role === 'faculty') {
      const faculty = await Faculty.findOne({ userId: req.user.userId });
      if (!faculty) {
        return notFoundResponse(res, 'Faculty profile');
      }
      const courses = await Course.find({ department: faculty.department, isActive: true })
        .populate('department', 'departmentCode name');
      return successResponse(res, 200, 'Faculty courses retrieved', courses);
    } else {
      // Admin gets all courses
      const courses = await Course.find({ isActive: true })
        .populate('department', 'departmentCode name');
      return successResponse(res, 200, 'All active courses retrieved', courses);
    }
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};
