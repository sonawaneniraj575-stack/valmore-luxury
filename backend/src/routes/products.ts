import { Router } from 'express';
import {
  getAllProducts,
  getProductById,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  getFeaturedProducts,
  getLimitedEditionProducts,
} from '../controllers/productController';
import { authenticate, authorize, optionalAuth } from '../middleware/auth';
import {
  validateProductCreation,
  handleValidationErrors,
} from '../middleware/validation';

const router = Router();

// Public routes
router.get('/', getAllProducts);
router.get('/featured', getFeaturedProducts);
router.get('/limited-edition', getLimitedEditionProducts);
router.get('/slug/:slug', getProductBySlug);
router.get('/:id', getProductById);

// Protected routes (admin only)
router.post(
  '/',
  authenticate,
  authorize('admin'),
  validateProductCreation,
  handleValidationErrors,
  createProduct
);

router.patch(
  '/:id',
  authenticate,
  authorize('admin'),
  updateProduct
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  deleteProduct
);

export default router;