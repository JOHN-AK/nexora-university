import mongoose from 'mongoose';
import Announcement from '../models/Announcement.js';
import AnnouncementRead from '../models/AnnouncementRead.js';
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  validationErrorResponse,
  serverErrorResponse,
} from '../utils/response.js';
import { createAuditLog } from '../services/auditService.js';

/**
 * Create Announcement (Admin only)
 */
export const createAnnouncement = async (req, res) => {
  try {
    const { title, content, category, targetAudience, departmentId, status, isPinned, scheduledFor, expiresAt } = req.body;

    if (!title || !content || !targetAudience) {
      return validationErrorResponse(res, [
        { field: 'required', message: 'Title, content, and targetAudience are required' },
      ]);
    }

    const annStatus = status || 'draft';
    const now = new Date();

    const announcement = await Announcement.create({
      title,
      content,
      category: category || 'general',
      targetAudience,
      department: departmentId || undefined,
      status: annStatus,
      isPinned: Boolean(isPinned),
      scheduledFor: scheduledFor ? new Date(scheduledFor) : undefined,
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      publishedAt: annStatus === 'published' ? now : undefined,
      createdBy: req.user.userId,
    });

    await createAuditLog({
      actor: {
        userId: req.user.userId,
        role: req.user.role,
        email: req.user.email,
      },
      action: 'account.created',
      target: {
        resourceType: 'course', // or generic
        resourceId: announcement._id,
        resourceIdentifier: title,
      },
      outcome: 'success',
      request: req,
    });

    return successResponse(res, 201, 'Announcement created successfully', announcement);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * List Announcements (Role-filtered and audience-targeted)
 */
export const listAnnouncements = async (req, res) => {
  try {
    const { status, category, targetAudience } = req.query;
    const filter = {};
    const now = new Date();

    if (req.user.role === 'admin') {
      if (status) filter.status = status;
      if (category) filter.category = category;
      if (targetAudience) filter.targetAudience = targetAudience;
    } else {
      // Ordinary users (students, faculty) only see published announcements
      filter.status = 'published';
      // Exclude expired announcements
      filter.$or = [{ expiresAt: { $exists: false } }, { expiresAt: { $gt: now } }];
      // Exclude scheduled announcements whose publication time has not arrived
      filter.$and = [
        {
          $or: [
            { scheduledFor: { $exists: false } },
            { scheduledFor: { $lte: now } },
            { publishedAt: { $lte: now } },
          ],
        },
      ];

      // Audience targeting
      if (req.user.role === 'student') {
        filter.targetAudience = { $in: ['all', 'students'] };
      } else if (req.user.role === 'faculty') {
        filter.targetAudience = { $in: ['all', 'faculty'] };
      }
    }

    const announcements = await Announcement.find(filter)
      .populate('createdBy', 'email role')
      .populate('department', 'name departmentCode')
      .sort({ isPinned: -1, publishedAt: -1, createdAt: -1 });

    // Fetch read status for the current user
    const readRecords = await AnnouncementRead.find({ user: req.user.userId }).select('announcement');
    const readSet = new Set(readRecords.map(r => r.announcement.toString()));

    const enriched = announcements.map(ann => ({
      ...ann.toObject(),
      isRead: readSet.has(ann._id.toString()),
    }));

    return successResponse(res, 200, 'Announcements retrieved', enriched);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Get Announcement by ID
 */
export const getAnnouncementById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid announcement ID format', 'INVALID_ID');
    }

    const announcement = await Announcement.findById(id)
      .populate('createdBy', 'email role')
      .populate('department', 'name departmentCode');

    if (!announcement) {
      return notFoundResponse(res, 'Announcement');
    }

    // RBAC audience check for non-admin
    if (req.user.role !== 'admin') {
      if (announcement.status !== 'published') {
        return notFoundResponse(res, 'Announcement');
      }
      if (req.user.role === 'student' && !['all', 'students'].includes(announcement.targetAudience)) {
        return notFoundResponse(res, 'Announcement');
      }
      if (req.user.role === 'faculty' && !['all', 'faculty'].includes(announcement.targetAudience)) {
        return notFoundResponse(res, 'Announcement');
      }
    }

    const readRecord = await AnnouncementRead.findOne({
      announcement: id,
      user: req.user.userId,
    });

    return successResponse(res, 200, 'Announcement details retrieved', {
      ...announcement.toObject(),
      isRead: Boolean(readRecord),
    });
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Update Announcement (Admin only)
 */
export const updateAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid announcement ID format', 'INVALID_ID');
    }

    const updates = req.body;
    if (updates.status === 'published' && !updates.publishedAt) {
      updates.publishedAt = new Date();
    }

    const announcement = await Announcement.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!announcement) {
      return notFoundResponse(res, 'Announcement');
    }

    return successResponse(res, 200, 'Announcement updated successfully', announcement);
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Delete Announcement (Admin only)
 */
export const deleteAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid announcement ID format', 'INVALID_ID');
    }

    const announcement = await Announcement.findByIdAndDelete(id);
    if (!announcement) {
      return notFoundResponse(res, 'Announcement');
    }

    await AnnouncementRead.deleteMany({ announcement: id });

    return successResponse(res, 200, 'Announcement deleted successfully');
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Mark Announcement as Read
 */
export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid announcement ID format', 'INVALID_ID');
    }

    const announcement = await Announcement.findById(id);
    if (!announcement) {
      return notFoundResponse(res, 'Announcement');
    }

    // Upsert read record
    await AnnouncementRead.findOneAndUpdate(
      { announcement: id, user: req.user.userId },
      { $setOnInsert: { readAt: new Date() } },
      { upsert: true, new: true }
    );

    return successResponse(res, 200, 'Announcement marked as read');
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

/**
 * Get Unread Announcement Count
 */
export const getUnreadCount = async (req, res) => {
  try {
    const now = new Date();
    const filter = {
      status: 'published',
      $or: [{ expiresAt: { $exists: false } }, { expiresAt: { $gt: now } }],
    };

    if (req.user.role === 'student') {
      filter.targetAudience = { $in: ['all', 'students'] };
    } else if (req.user.role === 'faculty') {
      filter.targetAudience = { $in: ['all', 'faculty'] };
    }

    const publishedAnnouncements = await Announcement.find(filter).select('_id');
    const publishedIds = publishedAnnouncements.map(a => a._id);

    const readRecords = await AnnouncementRead.find({
      user: req.user.userId,
      announcement: { $in: publishedIds },
    }).select('announcement');

    const unreadCount = Math.max(0, publishedIds.length - readRecords.length);

    return successResponse(res, 200, 'Unread count retrieved', { unreadCount });
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};
