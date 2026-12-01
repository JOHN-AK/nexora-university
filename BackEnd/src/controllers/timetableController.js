import mongoose from 'mongoose';
import Classroom from '../models/Classroom.js';
import Timetable from '../models/Timetable.js';
import Department from '../models/Department.js';
import Course from '../models/Course.js';
import Faculty from '../models/Faculty.js';
import Student from '../models/Student.js';
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  validationErrorResponse,
  serverErrorResponse,
} from '../utils/response.js';
import { createAuditLog } from '../services/auditService.js';

/**
 * Helper: Convert HH:MM time string to minutes from midnight
 */
const timeToMinutes = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

/**
 * Helper: Check if two time intervals overlap
 * Overlap condition: start1 < end2 && end1 > start2
 */
const checkTimeOverlap = (start1, end1, start2, end2) => {
  const s1 = timeToMinutes(start1);
  const e1 = timeToMinutes(end1);
  const s2 = timeToMinutes(start2);
  const e2 = timeToMinutes(end2);

  return s1 < e2 && e1 > s2;
};

/**
 * Classroom Controllers
 */
export const listClassrooms = async (req, res) => {
  try {
    const classrooms = await Classroom.find({}).sort({ roomNumber: 1 });
    return successResponse(res, 200, 'Classrooms retrieved', classrooms);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

export const createClassroom = async (req, res) => {
  try {
    const { roomNumber, building, capacity, roomType } = req.body;
    if (!roomNumber || !building || capacity === undefined) {
      return validationErrorResponse(res, [
        { field: 'required', message: 'roomNumber, building, and capacity are required' },
      ]);
    }

    const classroom = await Classroom.create({
      roomNumber,
      building,
      capacity: Number(capacity),
      roomType: roomType || 'lecture_hall',
    });

    return successResponse(res, 201, 'Classroom created successfully', classroom);
  } catch (error) {
    if (error.code === 11000) {
      return errorResponse(res, 409, 'Room number already exists', 'DUPLICATE_ROOM');
    }
    return serverErrorResponse(res, error);
  }
};

/**
 * Timetable Controllers
 */
export const createTimetableEntry = async (req, res) => {
  try {
    const { departmentId, courseId, facultyId, classroomId, dayOfWeek, startTime, endTime, academicSession, semester } = req.body;

    if (!departmentId || !courseId || !facultyId || !classroomId || !dayOfWeek || !startTime || !endTime) {
      return validationErrorResponse(res, [
        { field: 'required', message: 'All timetable fields are required' },
      ]);
    }

    // Validate time range
    if (timeToMinutes(startTime) >= timeToMinutes(endTime)) {
      return errorResponse(res, 400, 'End time must be later than start time', 'INVALID_TIME_RANGE');
    }

    // Verify entities exist and are active
    const [dept, course, faculty, classroom] = await Promise.all([
      Department.findById(departmentId),
      Course.findById(courseId),
      Faculty.findById(facultyId),
      Classroom.findById(classroomId),
    ]);

    if (!dept) return notFoundResponse(res, 'Department');
    if (!course) return notFoundResponse(res, 'Course');
    if (!faculty || !faculty.isActive) return notFoundResponse(res, 'Active Faculty member');
    if (!classroom || !classroom.isActive) return notFoundResponse(res, 'Active Classroom');

    const session = academicSession || '2026-2027';

    // Conflict Detection: Fetch existing active timetable entries for the same day and session
    const existingEntries = await Timetable.find({
      dayOfWeek,
      academicSession: session,
      isActive: true,
    });

    for (const entry of existingEntries) {
      const overlaps = checkTimeOverlap(startTime, endTime, entry.startTime, entry.endTime);
      if (overlaps) {
        if (entry.faculty.toString() === facultyId) {
          return errorResponse(res, 409, `Faculty conflict: Assigned faculty is already teaching another class from ${entry.startTime} to ${entry.endTime}`, 'FACULTY_CONFLICT');
        }
        if (entry.classroom.toString() === classroomId) {
          return errorResponse(res, 409, `Classroom conflict: Selected room is already booked from ${entry.startTime} to ${entry.endTime}`, 'CLASSROOM_CONFLICT');
        }
        if (entry.course.toString() === courseId) {
          return errorResponse(res, 409, `Course conflict: This course is already scheduled at this time slot`, 'COURSE_CONFLICT');
        }
      }
    }

    const timetableEntry = await Timetable.create({
      department: departmentId,
      course: courseId,
      faculty: facultyId,
      classroom: classroomId,
      dayOfWeek,
      startTime,
      endTime,
      academicSession: session,
      semester: Number(semester) || 1,
    });

    await createAuditLog({
      actor: {
        userId: req.user.userId,
        role: req.user.role,
        email: req.user.email,
      },
      action: 'account.created', // or general action
      target: {
        resourceType: 'course',
        resourceId: timetableEntry._id,
        resourceIdentifier: `${dayOfWeek} ${startTime}-${endTime}`,
      },
      outcome: 'success',
      request: req,
    });

    return successResponse(res, 201, 'Timetable entry scheduled successfully', timetableEntry);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

export const listTimetable = async (req, res) => {
  try {
    const { departmentId, courseId, facultyId, classroomId, dayOfWeek, academicSession } = req.query;
    const filter = { isActive: true };

    if (departmentId) filter.department = departmentId;
    if (courseId) filter.course = courseId;
    if (classroomId) filter.classroom = classroomId;
    if (dayOfWeek) filter.dayOfWeek = dayOfWeek;
    if (academicSession) filter.academicSession = academicSession;

    if (req.user.role === 'faculty') {
      const faculty = await Faculty.findOne({ userId: req.user.userId });
      if (!faculty) return notFoundResponse(res, 'Faculty profile');
      filter.faculty = faculty._id;
    } else if (req.user.role === 'student') {
      const student = await Student.findOne({ userId: req.user.userId });
      if (!student) return notFoundResponse(res, 'Student profile');
      // Filter by student's course or department
      filter.$or = [{ course: student.course }, { department: student.department }];
    } else if (facultyId) {
      filter.faculty = facultyId;
    }

    const timetable = await Timetable.find(filter)
      .populate('department', 'departmentCode name')
      .populate('course', 'courseCode name')
      .populate('faculty', 'employeeId fullName')
      .populate('classroom', 'roomNumber building capacity')
      .sort({ dayOfWeek: 1, startTime: 1 });

    return successResponse(res, 200, 'Timetable retrieved', timetable);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

export const updateTimetableEntry = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid timetable ID format', 'INVALID_ID');
    }

    const existing = await Timetable.findById(id);
    if (!existing) {
      return notFoundResponse(res, 'Timetable entry');
    }

    const dayOfWeek = updates.dayOfWeek || existing.dayOfWeek;
    const startTime = updates.startTime || existing.startTime;
    const endTime = updates.endTime || existing.endTime;
    const facultyId = updates.facultyId || updates.faculty || existing.faculty.toString();
    const classroomId = updates.classroomId || updates.classroom || existing.classroom.toString();
    const courseId = updates.courseId || updates.course || existing.course.toString();
    const session = updates.academicSession || existing.academicSession;

    if (startTime && endTime && timeToMinutes(startTime) >= timeToMinutes(endTime)) {
      return errorResponse(res, 400, 'End time must be later than start time', 'INVALID_TIME_RANGE');
    }

    // Conflict Check (excluding current entry)
    const activeEntries = await Timetable.find({
      _id: { $ne: id },
      dayOfWeek,
      academicSession: session,
      isActive: true,
    });

    for (const entry of activeEntries) {
      const overlaps = checkTimeOverlap(startTime, endTime, entry.startTime, entry.endTime);
      if (overlaps) {
        if (entry.faculty.toString() === facultyId) {
          return errorResponse(res, 409, `Faculty conflict: Assigned faculty is already teaching another class`, 'FACULTY_CONFLICT');
        }
        if (entry.classroom.toString() === classroomId) {
          return errorResponse(res, 409, `Classroom conflict: Selected room is already booked`, 'CLASSROOM_CONFLICT');
        }
      }
    }

    const updated = await Timetable.findByIdAndUpdate(id, updates, { new: true, runValidators: true })
      .populate('department', 'departmentCode name')
      .populate('course', 'courseCode name')
      .populate('faculty', 'employeeId fullName')
      .populate('classroom', 'roomNumber building capacity');

    return successResponse(res, 200, 'Timetable entry updated successfully', updated);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

export const deleteTimetableEntry = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid timetable ID format', 'INVALID_ID');
    }

    const deleted = await Timetable.findByIdAndDelete(id);
    if (!deleted) {
      return notFoundResponse(res, 'Timetable entry');
    }

    return successResponse(res, 200, 'Timetable entry deleted successfully');
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};
