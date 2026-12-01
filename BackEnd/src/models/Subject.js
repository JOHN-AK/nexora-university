import mongoose from 'mongoose';

/**
 * Subject Schema
 * Stores individual academic subjects per semester and degree course
 */
const subjectSchema = new mongoose.Schema(
  {
    subjectCode: {
      type: String,
      required: [true, 'Subject code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z0-9\s-]{2,20}$/, 'Please provide a valid subject code format'],
    },

    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
    },

    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department reference is required'],
    },

    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course reference is required'],
    },

    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be at least 1'],
      max: [12, 'Semester cannot exceed 12'],
    },

    subjectType: {
      type: String,
      required: [true, 'Subject type is required'],
      enum: ['Mandatory', 'Elective'],
    },

    electiveGroup: {
      type: String, // PE1, PE2, PE3, PE4, PE5, PE6 or undefined if Mandatory
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    credits: {
      type: Number,
      min: [0, 'Credits cannot be negative'],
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

subjectSchema.index({ subjectCode: 1 }, { unique: true });
subjectSchema.index({ department: 1, course: 1, semester: 1 });
subjectSchema.index({ subjectType: 1, electiveGroup: 1 });
subjectSchema.index({ isActive: 1 });

const Subject = mongoose.model('Subject', subjectSchema);

export default Subject;
