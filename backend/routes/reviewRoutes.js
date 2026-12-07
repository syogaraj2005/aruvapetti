import express from 'express';
import { body } from 'express-validator';
import { getReviews, createReview } from '../controllers/reviewController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/errorMiddleware.js';

const router = express.Router();

router.get('/', getReviews);
router.post(
  '/',
  optionalAuth,
  [
    body('customerName').trim().notEmpty().withMessage('Name is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1 to 5'),
    body('comment').trim().notEmpty().withMessage('Review comment is required'),
    validateRequest,
  ],
  createReview
);

export default router;
