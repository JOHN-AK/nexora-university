import mongoose from 'mongoose';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Department from '../models/Department.js';
import Course from '../models/Course.js';
import Faculty from '../models/Faculty.js';
import Invitation from '../models/Invitation.js';
import StudentActivationLog from '../models/StudentActivationLog.js';
import Session from '../models/Session.js';
import RefreshToken from '../models/RefreshToken.js';
import { generateSecureToken, hashToken } from '../utils/token.js';
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  forbiddenResponse,
  validationErrorResponse,
  serverErrorResponse,
} from '../utils/response.js';
import { logAccountCreated, createAuditLog } from '../services/auditService.js';
import { sendActivationEmail } from '../services/emailService.js';

const getISTDateString = () => {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
};

/**
 * Get current student's own profile
 * Registered BEFORE parameter routes (/students/me)
 */
export const getMyProfile = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return forbiddenResponse(res, 'Only students can access this endpoint');
    }

    const student = await Student.findOne({ userId: req.user.userId })
      .populate('department', 'departmentCode name')
      .populate('course', 'courseCode name duration');

    if (!student) {
      return notFoundResponse(res, 'Student profile');
    }

    return successResponse(res, 200, 'Profile retrieved', student);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * List students with pagination, search, and department scoping
 */
export const listStudents = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const filter = {};

    if (req.user.role === 'faculty') {
      const faculty = await Faculty.findOne({ userId: req.user.userId });
      if (!faculty) {
        return notFoundResponse(res, 'Faculty profile');
      }
      filter.department = faculty.department;
    }

    if (req.query.departmentId && req.user.role !== 'faculty') {
      filter.department = req.query.departmentId;
    }

    if (req.query.courseId) {
      filter.course = req.query.courseId;
    }

    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      filter.$or = [{ studentId: searchRegex }, { fullName: searchRegex }];
    }

    const [students, total] = await Promise.all([
      Student.find(filter)
        .populate('department', 'departmentCode name')
        .populate('course', 'courseCode name')
        .populate('userId', 'email accountStatus lastLogin')
        .skip(skip)
        .limit(limit)
        .sort({ studentId: 1 }),
      Student.countDocuments(filter),
    ]);

    return successResponse(res, 200, 'Students retrieved', {
      students,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Get student details by ID
 */
export const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid student identifier format', 'INVALID_ID');
    }

    const student = await Student.findById(id)
      .populate('department', 'departmentCode name')
      .populate('course', 'courseCode name duration')
      .populate('userId', 'email accountStatus lastLogin');

    if (!student) {
      return notFoundResponse(res, 'Student');
    }

    if (req.user.role === 'student' && student.userId._id.toString() !== req.user.userId.toString()) {
      return forbiddenResponse(res, 'You are not permitted to view another student’s record');
    }

    if (req.user.role === 'faculty') {
      const faculty = await Faculty.findOne({ userId: req.user.userId });
      if (!faculty) {
        return notFoundResponse(res, 'Faculty profile');
      }
      const studentDeptId = student.department._id ? student.department._id.toString() : student.department.toString();
      if (studentDeptId !== faculty.department.toString()) {
        return forbiddenResponse(res, 'You are not authorized to view student records outside your department');
      }
    }

    return successResponse(res, 200, 'Student details retrieved', student);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Deactivate student under institutional policy (soft deactivation) or permanently delete pending students
 */
export const deactivateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { permanent } = req.query;

    const student = await Student.findById(id);
    if (!student) {
      return notFoundResponse(res, 'Student');
    }

    const user = await User.findById(student.userId);
    if (!user) {
      return notFoundResponse(res, 'Associated user account');
    }

    // If student is pending_activation, DELETE performs permanent cleanup of pending account records
    if (user.accountStatus === 'pending_activation' || permanent === 'true') {
      if (user.accountStatus === 'active' && permanent === 'true') {
        // Active permanent deletion guard: check for academic dependencies if needed, or allow admin override
      }

      // Cleanup invitations, activation logs, sessions, and refresh tokens
      await Promise.all([
        Invitation.deleteMany({ userId: user._id }),
        StudentActivationLog.deleteMany({ student: student._id }),
        Session.updateMany({ userId: user._id }, { $set: { status: 'revoked', revokedAt: new Date(), revocationReason: 'Account permanently deleted' } }),
        RefreshToken.updateMany({ userId: user._id }, { $set: { isRevoked: true, revokedAt: new Date() } }),
      ]);

      await createAuditLog({
        actor: { userId: req.user.userId, role: req.user.role, email: req.user.email },
        action: 'account.deactivated',
        target: { resourceType: 'student', resourceId: student._id, resourceIdentifier: student.studentId },
        outcome: 'success',
        metadata: { reason: 'Permanent student account deletion' },
        request: req,
      });

      await Student.findByIdAndDelete(id);
      await User.findByIdAndDelete(user._id);

      return successResponse(res, 200, `Student account ${student.studentId} permanently deleted`);
    }

    // Soft deactivation for active students
    user.accountStatus = 'deactivated';
    await user.save();

    // Revoke active sessions and refresh tokens
    await Promise.all([
      Session.updateMany({ userId: user._id, status: 'active' }, { $set: { status: 'revoked', revokedAt: new Date(), revocationReason: 'Administrative deactivation' } }),
      RefreshToken.updateMany({ userId: user._id, isRevoked: false }, { $set: { isRevoked: true, revokedAt: new Date() } }),
    ]);

    await createAuditLog({
      actor: {
        userId: req.user.userId,
        role: req.user.role,
        email: req.user.email,
      },
      action: 'account.deactivated',
      target: {
        resourceType: 'student',
        resourceId: student._id,
        resourceIdentifier: student.studentId,
      },
      outcome: 'success',
      metadata: { reason: req.body.reason || 'Administrative policy deactivation' },
      request: req,
    });

    return successResponse(res, 200, `Student account ${student.studentId} successfully deactivated`);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Resend activation invitation for pending student account (Admin only)
 * Implements per-student operation serialization via activeOperationId lease,
 * precise token invalidation tied to operation ID, and explicit uncertain delivery classification.
 */
export const resendStudentInvitation = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid student ID format', 'INVALID_ID');
    }

    const student = await Student.findById(id).populate('userId');
    if (!student) {
      return notFoundResponse(res, 'Student record');
    }

    const user = await User.findById(student.userId._id || student.userId);
    if (!user) {
      return notFoundResponse(res, 'Associated user account');
    }

    if (user.accountStatus !== 'pending_activation') {
      return errorResponse(res, 400, 'Account is already active or deactivated', 'ACCOUNT_NOT_PENDING');
    }

    const istDate = getISTDateString();
    const operationId = generateSecureToken();
    const operationTimeoutMs = 60000; // 60 second active operation lease

    // 1. Ensure today's log document exists atomically
    try {
      await StudentActivationLog.create({
        student: student._id,
        user: user._id,
        istDate,
        regenerationsCount: 0,
      });
    } catch (err) {
      if (err.code !== 11000) {
        throw err;
      }
    }

    // 2. Atomically acquire per-student operation lease AND reserve quota (< 3)
    const now = new Date();
    const staleThreshold = new Date(now.getTime() - operationTimeoutMs);

    const reservedLog = await StudentActivationLog.findOneAndUpdate(
      {
        student: student._id,
        istDate,
        regenerationsCount: { $lt: 3 },
        $or: [
          { activeOperationId: { $exists: false } },
          { activeOperationId: null },
          { activeOperationAt: { $lt: staleThreshold } },
        ],
      },
      {
        $inc: { regenerationsCount: 1 },
        $set: { activeOperationId: operationId, activeOperationAt: now },
      },
      { new: true }
    );

    if (!reservedLog) {
      const currentLog = await StudentActivationLog.findOne({ student: student._id, istDate });
      if (currentLog && currentLog.regenerationsCount >= 3) {
        await createAuditLog({
          actor: { userId: req.user.userId, role: req.user.role, email: req.user.email },
          action: 'account.created',
          target: { resourceType: 'student', resourceId: student._id, resourceIdentifier: student.studentId },
          outcome: 'failure',
          metadata: { action: 'resend_invitation_rejected', reason: 'RATE_LIMIT_EXCEEDED', istDate },
          request: req,
        });
        return errorResponse(res, 429, 'Daily activation invitation regeneration limit (3 per day IST) exceeded for this student', 'RATE_LIMIT_EXCEEDED');
      }

      return errorResponse(res, 409, 'An activation resend operation is already in progress for this student. Please try again shortly.', 'INVITATION_OPERATION_IN_PROGRESS');
    }

    let newInvitationDoc = null;
    let operationCommitted = false;

    try {
      // 3. Generate fresh single-use activation token and persist
      const rawActivationToken = generateSecureToken();
      const tokenHash = hashToken(rawActivationToken);

      const [createdInvitation] = await Invitation.create([{
        userId: user._id,
        type: 'activation',
        tokenHash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        requestedFrom: {
          ipAddress: req.ip,
          userAgent: req.get('user-agent'),
        },
      }]);
      newInvitationDoc = createdInvitation;

      // 4. Dispatch email and classify outcome strictly
      let emailResult = null;
      let emailExceptionOccurred = false;

      try {
        emailResult = await sendActivationEmail(
          { email: user.email, fullName: student.fullName, role: 'student' },
          rawActivationToken
        );
      } catch (emailErr) {
        emailExceptionOccurred = true;
        emailResult = { success: false, reason: emailErr.message };
      }

      if (emailExceptionOccurred || !emailResult) {
        await StudentActivationLog.updateOne(
          { student: student._id, istDate, activeOperationId: operationId },
          { $set: { activeOperationState: 'delivery_uncertain', activeOperationId: null, activeOperationAt: null } }
        );

        await createAuditLog({
          actor: { userId: req.user.userId, role: req.user.role, email: req.user.email },
          action: 'account.created',
          target: { resourceType: 'student', resourceId: student._id, resourceIdentifier: student.studentId },
          outcome: 'failure',
          metadata: { action: 'resend_invitation_uncertain', reason: 'EMAIL_DISPATCH_EXCEPTION', istDate, operationId },
          request: req,
        });

        return errorResponse(res, 504, 'Email dispatch status uncertain due to network timeout or provider exception. Quota reserved; please reconcile.', 'DELIVERY_UNCERTAIN');
      }

      if (emailResult.success === false) {
        await StudentActivationLog.updateOne(
          { student: student._id, istDate, activeOperationId: operationId },
          {
            $inc: { regenerationsCount: -1 },
            $set: { activeOperationId: null, activeOperationAt: null, activeOperationState: 'rejected' },
          }
        );

        if (newInvitationDoc && newInvitationDoc._id) {
          await Invitation.deleteOne({ _id: newInvitationDoc._id });
        }

        await createAuditLog({
          actor: { userId: req.user.userId, role: req.user.role, email: req.user.email },
          action: 'account.created',
          target: { resourceType: 'student', resourceId: student._id, resourceIdentifier: student.studentId },
          outcome: 'failure',
          metadata: { action: 'resend_invitation_rejected', reason: emailResult.reason || 'EMAIL_REJECTED', istDate, operationId },
          request: req,
        });

        return errorResponse(res, 502, 'Email provider rejected activation invitation. Daily regeneration quota not consumed.', 'EMAIL_REJECTED');
      }

      // Re-verify that our operation lease is still valid and un-superseded
      const checkLock = await StudentActivationLog.findOne({ student: student._id, istDate, activeOperationId: operationId });
      if (!checkLock) {
        return errorResponse(res, 409, 'Operation lease expired or superseded during dispatch. Action aborted for safety.', 'LEASE_EXPIRED');
      }

      // Invalidate previous unused activation tokens belonging strictly to this user, excluding the new one
      await Invitation.updateMany(
        {
          userId: user._id,
          type: 'activation',
          used: false,
          _id: { $ne: newInvitationDoc._id },
        },
        { $set: { used: true, usedAt: new Date() } }
      );

      // Release operation lock and mark state committed
      await StudentActivationLog.updateOne(
        { student: student._id, istDate, activeOperationId: operationId },
        { $set: { activeOperationId: null, activeOperationAt: null, activeOperationState: 'committed' } }
      );
      operationCommitted = true;

      await createAuditLog({
        actor: { userId: req.user.userId, role: req.user.role, email: req.user.email },
        action: 'account.created',
        target: { resourceType: 'student', resourceId: student._id, resourceIdentifier: student.studentId },
        outcome: 'success',
        metadata: { action: 'resend_invitation', targetEmail: user.email, istDate, operationId },
        request: req,
      });

      return successResponse(res, 200, 'Student activation invitation regenerated successfully', {
        email: user.email,
        emailSent: true,
        ...(process.env.NODE_ENV !== 'production' && {
          activationLink: `${process.env.CLIENT_ORIGIN || 'http://localhost:3000'}/activate?token=${rawActivationToken}`,
        }),
      });

    } catch (opError) {
      if (!operationCommitted) {
        await StudentActivationLog.updateOne(
          { student: student._id, istDate, activeOperationId: operationId },
          {
            $inc: { regenerationsCount: -1 },
            $set: { activeOperationId: null, activeOperationAt: null, activeOperationState: 'exception_rollback' },
          }
        );
        if (newInvitationDoc && newInvitationDoc._id) {
          await Invitation.deleteOne({ _id: newInvitationDoc._id });
        }
      }
      throw opError;
    }
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Create a new student (Admin only)
 */
export const createStudent = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const {
      studentId,
      name,
      email,
      phone,
      departmentId,
      courseId,
      academicYear,
      semester,
    } = req.body;

    if (!studentId || !name || !email || !departmentId || !courseId || !academicYear || !semester) {
      await session.abortTransaction();
      session.endSession();
      return validationErrorResponse(res, [
        { field: 'required', message: 'studentId, name, email, departmentId, courseId, academicYear, and semester are required' },
      ]);
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() }).session(session);
    if (existingUser) {
      await session.abortTransaction();
      session.endSession();
      return errorResponse(res, 409, 'An account with this email already exists', 'DUPLICATE_EMAIL');
    }

    const existingStudent = await Student.findOne({ studentId }).session(session);
    if (existingStudent) {
      await session.abortTransaction();
      session.endSession();
      return errorResponse(res, 409, 'Student ID already in use', 'DUPLICATE_STUDENT_ID');
    }

    const department = await Department.findById(departmentId).session(session);
    if (!department) {
      await session.abortTransaction();
      session.endSession();
      return notFoundResponse(res, 'Department');
    }

    const course = await Course.findById(courseId).session(session);
    if (!course) {
      await session.abortTransaction();
      session.endSession();
      return notFoundResponse(res, 'Course');
    }

    const studentProfileId = new mongoose.Types.ObjectId();
    const userId = new mongoose.Types.ObjectId();

    const student = new Student({
      _id: studentProfileId,
      studentId,
      fullName: name,
      phone,
      department: departmentId,
      course: courseId,
      academicYear: Number(academicYear),
      semester: Number(semester),
      userId,
    });
    await student.save({ session });

    const user = new User({
      _id: userId,
      email: email.toLowerCase(),
      role: 'student',
      accountStatus: 'pending_activation',
      profileId: studentProfileId,
    });
    await user.save({ session });

    const rawActivationToken = generateSecureToken();
    const tokenHash = hashToken(rawActivationToken);

    await Invitation.create(
      [
        {
          userId: user._id,
          type: 'activation',
          tokenHash,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          requestedFrom: {
            ipAddress: req.ip,
            userAgent: req.get('user-agent'),
          },
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    await logAccountCreated(req.user, user, student, req);

    const emailResult = await sendActivationEmail({ email: user.email, fullName: student.fullName, role: 'student' }, rawActivationToken);

    return successResponse(res, 201, 'Student provisioned successfully. Activation invitation generated.', {
      student: {
        id: student._id,
        studentId: student.studentId,
        name: student.fullName,
        email: user.email,
        accountStatus: user.accountStatus,
        department: department.name,
        course: course.name,
      },
      emailSent: emailResult.success,
      ...(process.env.NODE_ENV !== 'production' && {
        activationToken: rawActivationToken,
        activationLink: `${process.env.CLIENT_ORIGIN || 'http://localhost:3000'}/activate?token=${rawActivationToken}`,
      }),
    });
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    session.endSession();
    return serverErrorResponse(res, error);
  }
};
