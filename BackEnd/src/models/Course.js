import mongoose from 'mongoose';

/**
 * Course Schema
 * Course/program records
 */
const courseSchema = new mongoose.Schema(
  {
    courseCode: {
      type: String,
      required: [true, 'Course code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z0-9]{2,15}$/, 'Course code must be 2-15 uppercase alphanumeric characters'],
    },

    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
    },

    duration: {
      years: {
        type: Number,
        required: [true, 'Course duration in years is required'],
        min: [1, 'Duration must be at least 1 year'],
      },
      semesters: {
        type: Number,
        required: [true, 'Course duration in semesters is required'],
        min: [1, 'Duration must be at least 1 semester'],
      },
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

// Indexes
courseSchema.index({ courseCode: 1 }, { unique: true });
courseSchema.index({ department: 1 });
courseSchema.index({ isActive: 1 });

const Course = mongoose.model('Course', courseSchema);

export default Course;
