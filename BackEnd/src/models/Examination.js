import mongoose from 'mongoose';

/**
 * Examination Schema
 * Stores exam definitions, schedules, and grading parameters
 * Extended for Phase 1 Correction: Independent publication lifecycles & partial unique index
 */
const examinationSchema = new mongoose.Schema(
  {
    examName: {
      type: String,
      required: [true, 'Examination name is required'],
      trim: true,
    },
    examType: {
      type: String,
      enum: ['midterm', 'final', 'quiz', 'practical', 'assignment'],
      required: [true, 'Examination type is required'],
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course is required'],
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
    },
    semester: {
      type: Number,
      min: [1, 'Semester must be at least 1'],
      max: [8, 'Semester cannot exceed 8'],
    },
    examDate: {
      type: Date,
      required: [true, 'Examination date is required'],
    },
    startTime: {
      type: String,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Start time must be in HH:MM format (24-hour)'],
    },
    endTime: {
      type: String,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'End time must be in HH:MM format (24-hour)'],
    },
    reportingTime: {
      type: String,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Reporting time must be in HH:MM format (24-hour)'],
    },
    duration: {
      type: Number,
      min: [1, 'Duration must be at least 1 minute'],
    },
    location: {
      type: String,
      trim: true,
    },
    academicSession: {
      type: String,
      default: '2026-2027',
    },
    maxMarks: {
      type: Number,
      required: [true, 'Maximum marks is required'],
      min: [1, 'Maximum marks must be at least 1'],
    },
    passingMarks: {
      type: Number,
      required: [true, 'Passing marks is required'],
      min: [0, 'Passing marks cannot be negative'],
    },
    description: {
      type: String,
      trim: true,
    },
    // Independent publication lifecycles
    schedulePublished: {
      type: Boolean,
      default: false,
    },
    resultsPublished: {
      type: Boolean,
      default: false,
    },
    // Deprecated alias for backwards compatibility
    isPublished: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

examinationSchema.index({ course: 1 });
examinationSchema.index({ department: 1 });
examinationSchema.index({ subject: 1 });
examinationSchema.index({ semester: 1 });
examinationSchema.index({ schedulePublished: 1 });
examinationSchema.index({ resultsPublished: 1 });
examinationSchema.index({ examDate: 1 });

// Partial unique compound index to prevent duplicate active subject-specific examinations
examinationSchema.index(
  { subject: 1, semester: 1, academicSession: 1, examType: 1, examDate: 1 },
  {
    unique: true,
    partialFilterExpression: { subject: { $exists: true, $ne: null }, isActive: true },
  }
);

const Examination = mongoose.model('Examination', examinationSchema);

export default Examination;
