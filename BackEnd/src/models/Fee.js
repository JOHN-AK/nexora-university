import mongoose from 'mongoose';

/**
 * Fee Schema
 * Manages student fee invoices, dues, and payment tracking
 */
const feeSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student reference is required'],
    },
    academicSession: {
      type: String,
      required: [true, 'Academic session is required'],
      default: '2026-2027',
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be at least 1'],
    },
    tuitionFee: {
      type: Number,
      required: [true, 'Tuition fee amount is required'],
      min: [0, 'Fee cannot be negative'],
    },
    libraryFee: {
      type: Number,
      default: 0,
      min: [0, 'Fee cannot be negative'],
    },
    laboratoryFee: {
      type: Number,
      default: 0,
      min: [0, 'Fee cannot be negative'],
    },
    otherDues: {
      type: Number,
      default: 0,
      min: [0, 'Fee cannot be negative'],
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    paidAmount: {
      type: Number,
      default: 0,
      min: [0, 'Paid amount cannot be negative'],
    },
    status: {
      type: String,
      enum: ['pending', 'partial', 'paid', 'overdue'],
      default: 'pending',
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    paidAt: {
      type: Date,
    },
    paymentMethod: {
      type: String,
      enum: ['bank_transfer', 'credit_card', 'cash', 'online_portal'],
    },
    transactionReference: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

feeSchema.index({ student: 1 });
feeSchema.index({ status: 1 });
feeSchema.index({ academicSession: 1, semester: 1 });

const Fee = mongoose.model('Fee', feeSchema);

export default Fee;
