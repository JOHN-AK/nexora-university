import mongoose from 'mongoose';

/**
 * Classroom Schema
 * Represents campus rooms and lecture halls for timetable scheduling
 */
const classroomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: [true, 'Room number is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    building: {
      type: String,
      required: [true, 'Building name is required'],
      trim: true,
    },
    capacity: {
      type: Number,
      required: [true, 'Seating capacity is required'],
      min: [1, 'Capacity must be at least 1'],
    },
    roomType: {
      type: String,
      enum: ['lecture_hall', 'laboratory', 'seminar_room', 'auditorium'],
      default: 'lecture_hall',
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

classroomSchema.index({ roomNumber: 1 }, { unique: true });
classroomSchema.index({ isActive: 1 });

const Classroom = mongoose.model('Classroom', classroomSchema);

export default Classroom;
