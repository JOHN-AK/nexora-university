import express from 'express';
import * as announcementController from '../controllers/announcementController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

// User & Admin announcements list & detail
router.get('/', announcementController.listAnnouncements);
router.get('/unread-count', announcementController.getUnreadCount);
router.get('/:id', announcementController.getAnnouncementById);
router.post('/:id/read', announcementController.markAsRead);

// Admin only operations
router.post('/', authorizeRoles('admin'), announcementController.createAnnouncement);
router.put('/:id', authorizeRoles('admin'), announcementController.updateAnnouncement);
router.delete('/:id', authorizeRoles('admin'), announcementController.deleteAnnouncement);

export default router;
