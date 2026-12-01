import express from 'express';
import * as feeController from '../controllers/feeController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

// List fees (Admin sees all, Student sees own)
router.get('/', feeController.listFees);

// Admin only operations
router.post('/', authorizeRoles('admin'), feeController.createFeeInvoice);
router.post('/:id/pay', authorizeRoles('admin'), feeController.recordPayment);

export default router;
