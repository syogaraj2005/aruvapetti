import express from 'express';
import { body } from 'express-validator';
import { createPayment, verifyPayment } from '../controllers/paymentController.js';
import { validateRequest } from '../middleware/errorMiddleware.js';

const router = express.Router();

router.post(
  '/create',
  [body('orderId').trim().notEmpty().withMessage('Order ID is required'), validateRequest],
  createPayment
);

router.post(
  '/verify',
  [body('orderId').trim().notEmpty().withMessage('Order ID is required'), validateRequest],
  verifyPayment
);

export default router;
