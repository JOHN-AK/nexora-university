import mongoose from 'mongoose';
import User from '../models/User.js';
import Faculty from '../models/Faculty.js';
import Department from '../models/Department.js';
import Invitation from '../models/Invitation.js';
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

/**
 * Faculty Controller
 * Following blueprint Section 3.3, 3.5, 5.2, and 8.3
 */

/**
 * Create a new faculty member (Admin only)
 */
export const createFaculty = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { employeeId, name, email, phone, departmentId, designation } = req.body;

    if (!employeeId || !name || !email || !departmentId || !designation) {
      await session.abortTransaction();
      session.endSession();
      return validationErrorResponse(res, [
        { field: 'required', message: 'employeeId, name, email, departmentId, and designation are required' },
      ]);
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() }).session(session);
    if (existingUser) {
      await session.abortTransaction();
      session.endSession();
      return errorResponse(res, 409, 'An account with this email already exists', 'DUPLICATE_EMAIL');
    }

    const existingFaculty = await Faculty.findOne({ employeeId }).session(session);
    if (existingFaculty) {
      await session.abortTransaction();
      session.endSession();
      return errorResponse(res, 409, 'Employee ID already in use', 'DUPLICATE_EMPLOYEE_ID');
    }

    const department = await Department.findById(departmentId).session(session);
    if (!department) {
      await session.abortTransaction();
      session.endSession();
      return notFoundResponse(res, 'Department');
    }

    const facultyProfileId = new mongoose.Types.ObjectId();
    const userId = new mongoose.Types.ObjectId();

    const faculty = new Faculty({
      _id: facultyProfileId,
      employeeId,
      fullName: name,
      phone,
      department: departmentId,
      designation,
      userId,
    });

    const validationError = faculty.validateSync();
    if (validationError) {
      await session.abortTransaction();
      session.endSession();
      const errors = Object.values(validationError.errors).map(err => ({
        field: err.path,
        message: err.message,
      }));
      return validationErrorResponse(res, errors);
    }

    await faculty.save({ session });

    const user = new User({
      _id: userId,
      email: email.toLowerCase(),
      role: 'faculty',
      accountStatus: 'pending_activation',
      profileId: facultyProfileId,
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

    await logAccountCreated(req.user, user, faculty, req);

    const emailResult = await sendActivationEmail({ email: user.email, fullName: faculty.fullName, role: 'faculty' }, rawActivationToken);

    return successResponse(res, 201, 'Faculty account created. Activation invitation generated.', {
      faculty: {
        id: faculty._id,
        employeeId: faculty.employeeId,
        name: faculty.fullName,
        email: user.email,
        designation: faculty.designation,
        department: department.name,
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

/**
 * Resend activation invitation for pending faculty member (Admin only)
 */
export const resendFacultyInvitation = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid faculty ID format', 'INVALID_ID');
    }

    const faculty = await Faculty.findById(id).populate('userId');
    if (!faculty) {
      return notFoundResponse(res, 'Faculty member');
    }

    const user = await User.findById(faculty.userId._id || faculty.userId);
    if (!user) {
      return notFoundResponse(res, 'Associated user account');
    }

    if (user.accountStatus !== 'pending_activation') {
      return errorResponse(res, 400, 'Account is already active or deactivated', 'ACCOUNT_NOT_PENDING');
    }

    await Invitation.updateMany(
      { userId: user._id, type: 'activation', used: false },
      { $set: { used: true, usedAt: new Date() } }
    );

    const rawActivationToken = generateSecureToken();
    const tokenHash = hashToken(rawActivationToken);

    await Invitation.create({
      userId: user._id,
      type: 'activation',
      tokenHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      requestedFrom: {
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      },
    });

    await createAuditLog({
      actor: {
        userId: req.user.userId,
        role: req.user.role,
        email: req.user.email,
      },
      action: 'account.created',
      target: {
        resourceType: 'faculty',
        resourceId: faculty._id,
        resourceIdentifier: faculty.employeeId,
      },
      outcome: 'success',
      metadata: { action: 'resend_invitation', targetEmail: user.email },
      request: req,
    });

    const emailResult = await sendActivationEmail({ email: user.email, fullName: faculty.fullName, role: 'faculty' }, rawActivationToken);

    return successResponse(res, 200, 'Activation invitation regenerated successfully', {
      email: user.email,
      emailSent: emailResult.success,
      ...(process.env.NODE_ENV !== 'production' && {
        activationToken: rawActivationToken,
        activationLink: `${process.env.CLIENT_ORIGIN || 'http://localhost:3000'}/activate?token=${rawActivationToken}`,
      }),
    });
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Deactivate or permanently delete faculty member (Admin only)
 */
export const deactivateFaculty = async (req, res) => {
  try {
    const { id } = req.params;
    const { permanent } = req.query;

    const faculty = await Faculty.findById(id);
    if (!faculty) {
      return notFoundResponse(res, 'Faculty member');
    }

    const user = await User.findById(faculty.userId);
    if (!user) {
      return notFoundResponse(res, 'Associated user account');
    }

    if (user.accountStatus === 'pending_activation' || permanent === 'true') {
      await Promise.all([
        Invitation.deleteMany({ userId: user._id }),
        Session.updateMany({ userId: user._id }, { $set: { status: 'revoked', revokedAt: new Date(), revocationReason: 'Faculty account permanently deleted' } }),
        RefreshToken.updateMany({ userId: user._id }, { $set: { isRevoked: true, revokedAt: new Date() } }),
      ]);

      await createAuditLog({
        actor: { userId: req.user.userId, role: req.user.role, email: req.user.email },
        action: 'account.deactivated',
        target: { resourceType: 'faculty', resourceId: faculty._id, resourceIdentifier: faculty.employeeId },
        outcome: 'success',
        metadata: { reason: 'Permanent faculty account deletion' },
        request: req,
      });

      await Faculty.findByIdAndDelete(id);
      await User.findByIdAndDelete(user._id);

      return successResponse(res, 200, `Faculty member ${faculty.employeeId} permanently deleted`);
    }

    user.accountStatus = 'deactivated';
    await user.save();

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
        resourceType: 'faculty',
        resourceId: faculty._id,
        resourceIdentifier: faculty.employeeId,
      },
      outcome: 'success',
      metadata: { reason: req.body.reason || 'Administrative policy deactivation' },
      request: req,
    });

    return successResponse(res, 200, `Faculty account ${faculty.employeeId} successfully deactivated`);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Get current faculty's own profile
 * Registered BEFORE parameter routes (/faculty/me)
 */
export const getMyProfile = async (req, res) => {
  try {
    if (req.user.role !== 'faculty') {
      return forbiddenResponse(res, 'Only faculty members can access this profile route');
    }

    const faculty = await Faculty.findOne({ userId: req.user.userId }).populate('department');
    if (!faculty) {
      return notFoundResponse(res, 'Faculty profile');
    }

    return successResponse(res, 200, 'Profile retrieved', faculty);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * List faculty members
 */
export const listFaculty = async (req, res) => {
  try {
    const filter = {};
    if (req.query.departmentId) {
      filter.department = req.query.departmentId;
    }

    const facultyList = await Faculty.find(filter)
      .populate('department', 'departmentCode name')
      .populate('userId', 'email accountStatus lastLogin')
      .sort({ employeeId: 1 });

    return successResponse(res, 200, 'Faculty list retrieved', facultyList);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Get faculty details by ID
 */
export const getFacultyById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid faculty ID format', 'INVALID_ID');
    }

    const faculty = await Faculty.findById(id)
      .populate('department', 'departmentCode name')
      .populate('userId', 'email accountStatus');

    if (!faculty) {
      return notFoundResponse(res, 'Faculty member');
    }

    return successResponse(res, 200, 'Faculty details retrieved', faculty);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};
