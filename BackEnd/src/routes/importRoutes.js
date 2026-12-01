import express from 'express';
import * as importController from '../controllers/importController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

// Admin only CSV import endpoints
router.post('/preview', authorizeRoles('admin'), importController.previewBulkImport);
router.post('/execute', authorizeRoles('admin'), importController.executeBulkImport);

export default router;
