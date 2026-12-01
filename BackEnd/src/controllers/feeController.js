import mongoose from 'mongoose';
import Fee from '../models/Fee.js';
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
 * Create or Invoice Fee for Student (Admin only)
 */
export const createFeeInvoice = async (req, res) => {
  try {
    const { studentId, academicSession, semester, tuitionFee, libraryFee, laboratoryFee, otherDues, dueDate } = req.body;

    if (!studentId || tuitionFee === undefined || !dueDate) {
      return validationErrorResponse(res, [
        { field: 'required', message: 'studentId, tuitionFee, and dueDate are required' },
      ]);
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return notFoundResponse(res, 'Student');
    }

    const tFee = Number(tuitionFee) || 0;
    const lFee = Number(libraryFee) || 0;
    const labFee = Number(laboratoryFee) || 0;
    const oDues = Number(otherDues) || 0;
    const totalAmount = tFee + lFee + labFee + oDues;

    const feeInvoice = await Fee.create({
      student: studentId,
      academicSession: academicSession || '2026-2027',
      semester: Number(semester) || student.semester || 1,
      tuitionFee: tFee,
      libraryFee: lFee,
      laboratoryFee: labFee,
      otherDues: oDues,
      totalAmount,
      dueDate: new Date(dueDate),
      status: 'pending',
    });

    await createAuditLog({
      actor: {
        userId: req.user.userId,
        role: req.user.role,
        email: req.user.email,
      },
      action: 'fee.created',
      target: {
        resourceType: 'fee',
        resourceId: feeInvoice._id,
        resourceIdentifier: student.studentId,
      },
      outcome: 'success',
      metadata: { totalAmount },
      request: req,
    });

    return successResponse(res, 201, 'Fee invoice created successfully', feeInvoice);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * List Fees (Admin sees all; Student sees own fee invoices)
 */
export const listFees = async (req, res) => {
  try {
    const { studentId, status } = req.query;
    const filter = {};

    if (status) filter.status = status;

    if (req.user.role === 'student') {
      const student = await Student.findOne({ userId: req.user.userId });
      if (!student) {
        return notFoundResponse(res, 'Student profile');
      }
      filter.student = student._id;
    } else if (studentId) {
      filter.student = studentId;
    }

    const fees = await Fee.find(filter)
      .populate({
        path: 'student',
        select: 'studentId fullName rollNumber department course',
        populate: [{ path: 'department', select: 'name' }, { path: 'course', select: 'name' }],
      })
      .sort({ createdAt: -1 });

    return successResponse(res, 200, 'Fee records retrieved', fees);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Record Fee Payment (Admin only)
 */
export const recordPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { paidAmount, paymentMethod, transactionReference } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid fee invoice ID format', 'INVALID_ID');
    }

    const fee = await Fee.findById(id);
    if (!fee) {
      return notFoundResponse(res, 'Fee invoice');
    }

    const payment = Number(paidAmount);
    if (isNaN(payment) || payment <= 0) {
      return errorResponse(res, 400, 'Valid positive payment amount is required', 'INVALID_AMOUNT');
    }

    fee.paidAmount = (fee.paidAmount || 0) + payment;
    if (fee.paidAmount >= fee.totalAmount) {
      fee.status = 'paid';
      fee.paidAmount = fee.totalAmount; // Cap at total
    } else {
      fee.status = 'partial';
    }

    fee.paidAt = new Date();
    if (paymentMethod) fee.paymentMethod = paymentMethod;
    if (transactionReference) fee.transactionReference = transactionReference;

    await fee.save();

    await createAuditLog({
      actor: {
        userId: req.user.userId,
        role: req.user.role,
        email: req.user.email,
      },
      action: 'payment.verified',
      target: {
        resourceType: 'fee',
        resourceId: fee._id,
      },
      outcome: 'success',
      metadata: { paidAmount: payment, newStatus: fee.status },
      request: req,
    });

    return successResponse(res, 200, 'Fee payment recorded successfully', fee);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};
