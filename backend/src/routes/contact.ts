import { Router } from 'express';
import { submitContactForm } from '../controllers/contactController';
import {
  validateContactForm,
  handleValidationErrors,
} from '../middleware/validation';

const router = Router();

// Submit contact form
router.post(
  '/submit',
  validateContactForm,
  handleValidationErrors,
  submitContactForm
);

export default router;