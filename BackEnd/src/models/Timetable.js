import mongoose from 'mongoose';

/**
 * Timetable Schema
 * Stores institutional class schedules with faculty, course, classroom, and timing
 */
const timetableSchema = new mongoose.Schema(
  {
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
    faculty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Faculty',
      required: [true, 'Faculty member is required'],
    },
    classroom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Classroom',
      required: [true, 'Classroom is required'],
    },
    dayOfWeek: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      required: [true, 'Day of the week is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required (HH:MM)'],
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Start time must be in HH:MM format'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required (HH:MM)'],
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'End time must be in HH:MM format'],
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
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

timetableSchema.index({ department: 1 });
timetableSchema.index({ course: 1 });
timetableSchema.index({ faculty: 1 });
timetableSchema.index({ classroom: 1 });
timetableSchema.index({ dayOfWeek: 1, academicSession: 1 });

const Timetable = mongoose.model('Timetable', timetableSchema);

export default Timetable;
