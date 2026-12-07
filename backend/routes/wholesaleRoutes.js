import express from 'express';
import { body } from 'express-validator';
import { createWholesaleEnquiry } from '../controllers/wholesaleController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/errorMiddleware.js';

const router = express.Router();

router.post(
  '/',
  optionalAuth,
  [
    body('customerName').trim().notEmpty().withMessage('Customer name is required'),
    body('mobile').trim().notEmpty().withMessage('Mobile number is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('requiredProduct').trim().notEmpty().withMessage('Required product is required'),
    body('requiredQuantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    validateRequest,
  ],
  createWholesaleEnquiry
);

export default router;
