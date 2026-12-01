import mongoose from 'mongoose';

/**
 * Faculty Schema
 * Faculty professional profile details
 * Following blueprint Section 9
 */
const facultySchema = new mongoose.Schema(
  {
    // Institutional identifier
    employeeId: {
      type: String,
      required: [true, 'Employee ID is required'],
      unique: true,
      trim: true,
      match: [/^EMP\d+$/, 'Employee ID must follow format: EMP followed by numbers'],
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

    // Professional information
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
    },

    designation: {
      type: String,
      required: [true, 'Designation is required'],
      enum: [
        'Professor',
        'Associate Professor',
        'Assistant Professor',
        'Lecturer',
        'Teaching Assistant',
      ],
    },

    joiningDate: {
      type: Date,
      default: Date.now,
    },

    isActive: {
      type: Boolean,
      default: true,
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
facultySchema.index({ employeeId: 1 }, { unique: true });
facultySchema.index({ userId: 1 }, { unique: true });
facultySchema.index({ department: 1 });

const Faculty = mongoose.model('Faculty', facultySchema);

export default Faculty;
