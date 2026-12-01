import mongoose from 'mongoose';
import Result from '../models/Result.js';
import Examination from '../models/Examination.js';
import Student from '../models/Student.js';
import Course from '../models/Course.js';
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
 * Helper to calculate grade and pass/fail status
 */
export const calculateGradeAndStatus = (obtained, max, passing) => {
  const percentage = (obtained / max) * 100;
  const status = obtained >= passing ? 'pass' : 'fail';

  let grade = 'F';
  if (status === 'pass') {
    if (percentage >= 90) grade = 'A+';
    else if (percentage >= 80) grade = 'A';
    else if (percentage >= 70) grade = 'B';
    else if (percentage >= 60) grade = 'C';
    else grade = 'D';
  }

  return { grade, status };
};

/**
 * Enter or Update Examination Results (Admin only)
 */
export const enterResults = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { examinationId, results } = req.body;
    // results is array of { studentId, obtainedMarks, remarks }

    if (!examinationId || !Array.isArray(results) || results.length === 0) {
      await session.abortTransaction();
      session.endSession();
      return validationErrorResponse(res, [
        { field: 'required', message: 'examinationId and results array are required' },
      ]);
    }

    const exam = await Examination.findById(examinationId).session(session);
    if (!exam) {
      await session.abortTransaction();
      session.endSession();
      return notFoundResponse(res, 'Examination');
    }

    const operations = [];

    for (const item of results) {
      const obtained = Number(item.obtainedMarks);
      if (isNaN(obtained) || obtained < 0 || obtained > exam.maxMarks) {
        await session.abortTransaction();
        session.endSession();
        return errorResponse(
          res,
          400,
          `Invalid marks for student ${item.studentId}: must be between 0 and ${exam.maxMarks}`,
          'INVALID_MARKS'
        );
      }

      const student = await Student.findById(item.studentId).session(session);
      if (!student) {
        await session.abortTransaction();
        session.endSession();
        return notFoundResponse(res, `Student ID ${item.studentId}`);
      }

      const { grade, status } = calculateGradeAndStatus(obtained, exam.maxMarks, exam.passingMarks);

      operations.push({
        updateOne: {
          filter: {
            examination: examinationId,
            student: item.studentId,
          },
          update: {
            $set: {
              examination: examinationId,
              student: item.studentId,
              course: exam.course,
              obtainedMarks: obtained,
              maxMarks: exam.maxMarks,
              grade,
              status,
              remarks: item.remarks || '',
              publishedAt: exam.isPublished ? new Date() : undefined,
            },
          },
          upsert: true,
        },
      });
    }

    await Result.bulkWrite(operations, { session });

    await session.commitTransaction();
    session.endSession();

    await createAuditLog({
      actor: {
        userId: req.user.userId,
        role: req.user.role,
        email: req.user.email,
      },
      action: 'result.entered',
      target: {
        resourceType: 'examination',
        resourceId: exam._id,
        resourceIdentifier: exam.examName,
      },
      outcome: 'success',
      metadata: { count: results.length },
      request: req,
    });

    return successResponse(res, 200, 'Examination results entered successfully', {
      examinationId,
      count: results.length,
    });
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    session.endSession();
    return serverErrorResponse(res, error);
  }
};

/**
 * List Results (Admin/Faculty see all; Students see only their own published results)
 */
export const listResults = async (req, res) => {
  try {
    const { examinationId, studentId, courseId } = req.query;
    const filter = {};

    if (examinationId) filter.examination = examinationId;
    if (courseId) filter.course = courseId;

    if (req.user.role === 'student') {
      const student = await Student.findOne({ userId: req.user.userId });
      if (!student) {
        return notFoundResponse(res, 'Student profile');
      }
      filter.student = student._id;

      // Students can only see results for published examinations
      const publishedExams = await Examination.find({ isPublished: true }).select('_id');
      const publishedExamIds = publishedExams.map(e => e._id);

      if (filter.examination) {
        if (!publishedExamIds.some(id => id.toString() === filter.examination)) {
          return successResponse(res, 200, 'Results retrieved', []);
        }
      } else {
        filter.examination = { $in: publishedExamIds };
      }
    } else if (req.user.role === 'faculty') {
      const faculty = await Faculty.findOne({ userId: req.user.userId });
      if (!faculty) {
        return notFoundResponse(res, 'Faculty profile');
      }
      const coursesInFacultyDept = await Course.find({ department: faculty.department }).select('_id');
      const courseIds = coursesInFacultyDept.map(c => c._id);
      if (filter.course) {
        if (!courseIds.some(id => id.toString() === filter.course.toString())) {
          return successResponse(res, 200, 'Results retrieved', []);
        }
      } else {
        filter.course = { $in: courseIds };
      }
    } else if (studentId) {
      filter.student = studentId;
    }

    const results = await Result.find(filter)
      .populate({
        path: 'examination',
        select: 'examName examType maxMarks passingMarks examDate isPublished academicSession',
      })
      .populate('student', 'studentId fullName')
      .populate('course', 'courseCode name')
      .sort({ createdAt: -1 });

    return successResponse(res, 200, 'Results retrieved', results);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Get Students enrolled in a Course (for Admin results entry)
 */
export const getCourseStudents = async (req, res) => {
  try {
    const { courseId } = req.query;
    if (!courseId) {
      return validationErrorResponse(res, [
        { field: 'courseId', message: 'courseId is required' },
      ]);
    }

    const students = await Student.find({ course: courseId })
      .select('studentId fullName rollNumber');

    return successResponse(res, 200, 'Course students retrieved', students);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Publish Examination Results (Admin only)
 */
export const publishExaminationResults = async (req, res) => {
  try {
    const { examinationId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(examinationId)) {
      return errorResponse(res, 400, 'Invalid examination ID format', 'INVALID_ID');
    }

    const exam = await Examination.findById(examinationId);
    if (!exam) {
      return notFoundResponse(res, 'Examination');
    }

    exam.isPublished = !exam.isPublished;
    await exam.save();

    if (exam.isPublished) {
      await Result.updateMany(
        { examination: examinationId },
        { $set: { publishedAt: new Date() } }
      );
    }

    await createAuditLog({
      actor: {
        userId: req.user.userId,
        role: req.user.role,
        email: req.user.email,
      },
      action: 'result.published',
      target: {
        resourceType: 'examination',
        resourceId: exam._id,
        resourceIdentifier: exam.examName,
      },
      outcome: 'success',
      metadata: { isPublished: exam.isPublished },
      request: req,
    });

    return successResponse(res, 200, `Examination results ${exam.isPublished ? 'published' : 'unpublished'} successfully`, exam);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};