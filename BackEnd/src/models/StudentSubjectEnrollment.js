import mongoose from 'mongoose';

/**
 * Subject Enrollment Schema
 * Stores student subject enrollments (mandatory assigned + student-selected electives)
 * Enforces immutable locking upon final submission
 */
const studentSubjectEnrollmentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student is required'],
    },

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

    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be at least 1'],
      max: [12, 'Semester cannot exceed 12'],
    },

    subjects: [
      {
        subject: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Subject',
          required: true,
        },
        enrollmentType: {
          type: String,
          enum: ['Mandatory', 'Elective'],
          required: true,
        },
        electiveGroup: {
          type: String, // e.g. PE1, PE2, etc.
          trim: true,
        },
      },
    ],

    status: {
      type: String,
      enum: ['NOT_STARTED', 'IN_PROGRESS', 'SUBMITTED', 'LOCKED'],
      default: 'NOT_STARTED',
    },

    submittedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Unique compound index: One enrollment record per student per semester
studentSubjectEnrollmentSchema.index({ student: 1, semester: 1 }, { unique: true });
studentSubjectEnrollmentSchema.index({ department: 1, course: 1, semester: 1 });
studentSubjectEnrollmentSchema.index({ status: 1 });

const StudentSubjectEnrollment = mongoose.model('StudentSubjectEnrollment', studentSubjectEnrollmentSchema);

export default StudentSubjectEnrollment;
