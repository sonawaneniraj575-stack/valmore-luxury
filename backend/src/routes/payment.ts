import { Router } from 'express';
import {
  createPaymentOrder,
  verifyPayment,
  refundOrder,
} from '../controllers/paymentController';
import { authenticate, authorize } from '../middleware/auth';
import {
  validateOrderCreation,
  handleValidationErrors,
} from '../middleware/validation';

const router = Router();

// Create payment order
router.post(
  '/create-order',
  authenticate,
  validateOrderCreation,
  handleValidationErrors,
  createPaymentOrder
);

// Verify payment
router.post('/verify', authenticate, verifyPayment);

// Refund order (admin only)
router.post('/refund/:orderId', authenticate, authorize('admin'), refundOrder);

export default router;