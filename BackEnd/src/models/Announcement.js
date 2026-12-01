import mongoose from 'mongoose';

/**
 * Announcement Schema
 * Stores institutional announcements and notifications with audience targeting and scheduling
 */
const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Announcement title is required'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Announcement content is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['general', 'academic', 'exam', 'fees', 'event', 'urgent'],
      default: 'general',
    },
    targetAudience: {
      type: String,
      enum: ['all', 'students', 'faculty', 'admins'],
      required: [true, 'Target audience is required'],
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    scheduledFor: {
      type: Date,
    },
    expiresAt: {
      type: Date,
    },
    publishedAt: {
      type: Date,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

announcementSchema.index({ status: 1, targetAudience: 1 });
announcementSchema.index({ publishedAt: -1 });
announcementSchema.index({ isPinned: -1 });

const Announcement = mongoose.model('Announcement', announcementSchema);

export default Announcement;
