import mongoose from 'mongoose';

/**
 * AnnouncementRead Schema
 * Tracks read status for announcements per user
 */
const announcementReadSchema = new mongoose.Schema(
  {
    announcement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Announcement',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    readAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

announcementReadSchema.index({ announcement: 1, user: 1 }, { unique: true });
announcementReadSchema.index({ user: 1 });

const AnnouncementRead = mongoose.model('AnnouncementRead', announcementReadSchema);

export default AnnouncementRead;
