import mongoose from 'mongoose';

/**
 * Student Schema
 * Student academic and profile details
 * Following blueprint Section 9
 */
const studentSchema = new mongoose.Schema(
  {
    // Institutional identifier
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      unique: true,
      trim: true,
      match: [/^STU\d+$/, 'Student ID must follow format: STU followed by numbers'],
    },

    // Personal information
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },

    // Contact
    phone: {
      type: String,
      trim: true,
      match: [/^\+?[\d\s-()]+$/, 'Please provide a valid phone number'],
    },

    // Academic information
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
    },

    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course is required'],
    },

    academicYear: {
      type: Number,
      required: [true, 'Academic year is required'],
      min: [1, 'Academic year must be at least 1'],
      max: [6, 'Academic year cannot exceed 6'],
    },

    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be at least 1'],
      max: [12, 'Semester cannot exceed 12'],
    },

    enrollmentDate: {
      type: Date,
      default: Date.now,
    },

    // User reference (for authentication)
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
studentSchema.index({ studentId: 1 }, { unique: true });
studentSchema.index({ userId: 1 }, { unique: true });
studentSchema.index({ department: 1 });
studentSchema.index({ course: 1 });
studentSchema.index({ academicYear: 1, semester: 1 });

const Student = mongoose.model('Student', studentSchema);

export default Student;
