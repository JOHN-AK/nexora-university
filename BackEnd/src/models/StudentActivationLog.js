import mongoose from 'mongoose';

/**
 * Student Activation Log Schema
 * Tracks daily successful activation-token regenerations per student using IST timezone dates.
 */
const studentActivationLogSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    istDate: {
      type: String, // YYYY-MM-DD in Asia/Kolkata
      required: true,
      trim: true,
    },
    regenerationsCount: {
      type: Number,
      default: 0,
      min: 0,
      max: 3,
    },
  },
  {
    timestamps: true,
  }
);

studentActivationLogSchema.index({ student: 1, istDate: 1 }, { unique: true });
studentActivationLogSchema.index({ user: 1, istDate: 1 });

const StudentActivationLog = mongoose.model('StudentActivationLog', studentActivationLogSchema);

export default StudentActivationLog;
