import mongoose from 'mongoose';

/**
 * Department Schema
 * Department records
 */
const departmentSchema = new mongoose.Schema(
  {
    departmentCode: {
      type: String,
      required: [true, 'Department code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z]{2,10}$/, 'Department code must be 2-10 uppercase letters'],
    },

    name: {
      type: String,
      required: [true, 'Department name is required'],
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    headOfDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Faculty',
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
departmentSchema.index({ departmentCode: 1 }, { unique: true });
departmentSchema.index({ isActive: 1 });

const Department = mongoose.model('Department', departmentSchema);

export default Department;
