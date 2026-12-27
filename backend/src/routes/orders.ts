import { Router } from 'express';
import {
  getOrders,
  getOrderById,
  getOrderByNumber,
  updateOrderStatus,
  cancelOrder,
} from '../controllers/orderController';
import { authenticate, authorize, optionalAuth } from '../middleware/auth';

const router = Router();

// Customer and admin routes
router.get('/', authenticate, getOrders);
router.get('/:id', authenticate, getOrderById);

// Public order lookup (with email verification)
router.get('/number/:orderNumber', optionalAuth, getOrderByNumber);

// Customer routes
router.delete('/:id/cancel', authenticate, cancelOrder);

// Admin routes
router.patch(
  '/:id/status',
  authenticate,
  authorize('admin'),
  updateOrderStatus
);

export default router;