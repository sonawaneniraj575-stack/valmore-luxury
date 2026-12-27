import { Router } from 'express';
import {
  joinWaitingList,
  getWaitingListStatus,
  updateWaitingListPreferences,
  leaveWaitingList,
  getProductWaitingList,
} from '../controllers/waitingListController';
import { authenticate, authorize, optionalAuth } from '../middleware/auth';
import {
  validateWaitingListJoin,
  handleValidationErrors,
} from '../middleware/validation';

const router = Router();

// Public/optional auth routes
router.post(
  '/join',
  optionalAuth,
  validateWaitingListJoin,
  handleValidationErrors,
  joinWaitingList
);

router.get('/status/:productId', optionalAuth, getWaitingListStatus);

router.delete('/leave/:productId', optionalAuth, leaveWaitingList);

// Authenticated routes
router.patch(
  '/preferences/:id',
  authenticate,
  updateWaitingListPreferences
);

// Admin routes
router.get(
  '/product/:productId',
  authenticate,
  authorize('admin'),
  getProductWaitingList
);

export default router;