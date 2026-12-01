import mongoose from 'mongoose';

/**
 * Result Schema
 * Stores student obtained marks, calculated grades, and publication state
 */
const resultSchema = new mongoose.Schema(
  {
    examination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Examination',
      required: [true, 'Examination is required'],
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student is required'],
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course is required'],
    },
    obtainedMarks: {
      type: Number,
      required: [true, 'Obtained marks is required'],
      min: [0, 'Obtained marks cannot be negative'],
    },
    maxMarks: {
      type: Number,
      required: [true, 'Maximum marks is required'],
    },
    grade: {
      type: String,
      required: true,
      enum: ['A+', 'A', 'B', 'C', 'D', 'F'],
    },
    status: {
      type: String,
      required: true,
      enum: ['pass', 'fail'],
    },
    remarks: {
      type: String,
      trim: true,
    },
    publishedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate results for the same student and examination
resultSchema.index({ examination: 1, student: 1 }, { unique: true });
resultSchema.index({ student: 1 });
resultSchema.index({ examination: 1 });
resultSchema.index({ course: 1 });

const Result = mongoose.model('Result', resultSchema);

export default Result;
