import { Router } from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} from '../controllers/cartController';
import { optionalAuth } from '../middleware/auth';
import {
  validateCartUpdate,
  handleValidationErrors,
} from '../middleware/validation';

const router = Router();

// All cart routes support both authenticated and guest users
router.get('/', optionalAuth, getCart);

router.post(
  '/add',
  optionalAuth,
  validateCartUpdate,
  handleValidationErrors,
  addToCart
);

router.patch(
  '/update',
  optionalAuth,
  validateCartUpdate,
  handleValidationErrors,
  updateCartItem
);

router.delete('/item/:productId', optionalAuth, removeFromCart);

router.delete('/clear', optionalAuth, clearCart);

export default router;