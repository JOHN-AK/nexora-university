import mongoose from 'mongoose';
import StudentSubjectEnrollment from '../models/StudentSubjectEnrollment.js';
import Subject from '../models/Subject.js';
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
 * Student Enrollment Controller
 * Manages mandatory subject auto-assignment and student elective selections with permanent locking.
 */

/**
 * Get student enrollment for a specific semester
 * If no enrollment record exists yet, initialize it with all mandatory subjects for that semester.
 */
export const getMyEnrollment = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return errorResponse(res, 403, 'Only students can access enrollment', 'FORBIDDEN');
    }

    const student = await Student.findOne({ userId: req.user.userId });
    if (!student) {
      return notFoundResponse(res, 'Student profile');
    }

    const semester = req.query.semester ? Number(req.query.semester) : student.semester;

    // Find existing enrollment record
    let enrollment = await StudentSubjectEnrollment.findOne({
      student: student._id,
      semester,
    }).populate('subjects.subject', 'subjectCode name subjectType electiveGroup credits');

    // If not found, create initial enrollment with mandatory subjects pre-assigned
    if (!enrollment) {
      // Find all mandatory subjects for this department, course, and semester
      const mandatorySubjects = await Subject.find({
        department: student.department,
        course: student.course,
        semester,
        subjectType: 'Mandatory',
        isActive: true,
      });

      const subjectEntries = mandatorySubjects.map(sub => ({
        subject: sub._id,
        enrollmentType: 'Mandatory',
      }));

      enrollment = await StudentSubjectEnrollment.create({
        student: student._id,
        department: student.department,
        course: student.course,
        semester,
        subjects: subjectEntries,
        status: 'NOT_STARTED',
      });

      enrollment = await StudentSubjectEnrollment.findById(enrollment._id)
        .populate('subjects.subject', 'subjectCode name subjectType electiveGroup credits');
    }

    // Also fetch available elective groups/subjects for this semester
    const availableElectives = await Subject.find({
      department: student.department,
      course: student.course,
      semester,
      subjectType: 'Elective',
      isActive: true,
    }).select('subjectCode name electiveGroup credits');

    // Group electives by electiveGroup (e.g., PE1, PE2)
    const electiveGroups = {};
    availableElectives.forEach(sub => {
      const group = sub.electiveGroup || 'GENERAL';
      if (!electiveGroups[group]) {
        electiveGroups[group] = [];
      }
      electiveGroups[group].push(sub);
    });

    return successResponse(res, 200, 'Enrollment details retrieved', {
      enrollment,
      availableElectives: electiveGroups,
      studentAcademic: {
        semester: student.semester,
        department: student.department,
        course: student.course,
      },
    });
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Submit or update student elective selections (Immutable once locked)
 */
export const submitEnrollment = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return errorResponse(res, 403, 'Only students can submit enrollment', 'FORBIDDEN');
    }

    const { semester, selectedElectives } = req.body;
    // selectedElectives: object map like { PE1: subjectId1, PE2: subjectId2 }

    if (!semester || !selectedElectives || typeof selectedElectives !== 'object') {
      return validationErrorResponse(res, [
        { field: 'required', message: 'semester and selectedElectives object are required' },
      ]);
    }

    const student = await Student.findOne({ userId: req.user.userId });
    if (!student) {
      return notFoundResponse(res, 'Student profile');
    }

    const semNum = Number(semester);

    let enrollment = await StudentSubjectEnrollment.findOne({
      student: student._id,
      semester: semNum,
    });

    if (enrollment && (enrollment.status === 'LOCKED' || enrollment.status === 'SUBMITTED')) {
      return errorResponse(res, 403, 'Enrollment is already submitted and permanently locked.', 'ENROLLMENT_LOCKED');
    }

    // Find all mandatory subjects for this semester
    const mandatorySubjects = await Subject.find({
      department: student.department,
      course: student.course,
      semester: semNum,
      subjectType: 'Mandatory',
      isActive: true,
    });

    const subjectEntries = mandatorySubjects.map(sub => ({
      subject: sub._id,
      enrollmentType: 'Mandatory',
    }));

    // Find all available elective groups for this semester
    const availableElectives = await Subject.find({
      department: student.department,
      course: student.course,
      semester: semNum,
      subjectType: 'Elective',
      isActive: true,
    });

    // Identify unique elective groups (e.g. PE1, PE2)
    const uniqueGroups = [...new Set(availableElectives.map(e => e.electiveGroup))].filter(Boolean);

    // Validate that student selected exactly one subject from each required elective group
    for (const group of uniqueGroups) {
      const chosenSubId = selectedElectives[group];
      if (!chosenSubId) {
        return validationErrorResponse(res, [
          { field: group, message: `Selection required for elective group ${group}` },
        ]);
      }

      // Verify the chosen subject belongs to this group and semester
      const validSub = availableElectives.find(
        e => e._id.toString() === chosenSubId.toString() && e.electiveGroup === group
      );

      if (!validSub) {
        return validationErrorResponse(res, [
          { field: group, message: `Invalid subject selection for group ${group}` },
        ]);
      }

      subjectEntries.push({
        subject: validSub._id,
        enrollmentType: 'Elective',
        electiveGroup: group,
      });
    }

    if (!enrollment) {
      enrollment = new StudentSubjectEnrollment({
        student: student._id,
        department: student.department,
        course: student.course,
        semester: semNum,
        subjects: subjectEntries,
        status: 'LOCKED',
        submittedAt: new Date(),
      });
    } else {
      enrollment.subjects = subjectEntries;
      enrollment.status = 'LOCKED';
      enrollment.submittedAt = new Date();
    }

    await enrollment.save();

    const populated = await StudentSubjectEnrollment.findById(enrollment._id)
      .populate('subjects.subject', 'subjectCode name subjectType electiveGroup credits');

    await createAuditLog({
      actor: {
        userId: req.user.userId,
        role: req.user.role,
        email: req.user.email,
      },
      action: 'enrollment.submitted',
      target: {
        resourceType: 'enrollment',
        resourceId: enrollment._id,
        resourceIdentifier: `Student ${student.studentId} - Sem ${semNum}`,
      },
      outcome: 'success',
      request: req,
    });

    return successResponse(res, 200, 'Subject enrollment submitted and permanently locked successfully', populated);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Admin / Faculty: List student enrollments with filtering
 */
export const listEnrollments = async (req, res) => {
  try {
    const { departmentId, courseId, semester, studentId, status } = req.query;
    const filter = {};

    if (departmentId) filter.department = departmentId;
    if (courseId) filter.course = courseId;
    if (semester) filter.semester = Number(semester);
    if (studentId) filter.student = studentId;
    if (status) filter.status = status;

    const enrollments = await StudentSubjectEnrollment.find(filter)
      .populate('student', 'studentId fullName rollNumber')
      .populate('department', 'departmentCode name')
      .populate('course', 'courseCode name')
      .populate('subjects.subject', 'subjectCode name subjectType electiveGroup')
      .sort({ updatedAt: -1 });

    return successResponse(res, 200, 'Enrollments retrieved successfully', enrollments);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};
