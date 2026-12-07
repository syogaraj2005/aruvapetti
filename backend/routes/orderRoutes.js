import express from 'express';
import { body } from 'express-validator';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  trackOrder,
  downloadInvoice,
} from '../controllers/orderController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/errorMiddleware.js';

const router = express.Router();

router.post(
  '/',
  optionalAuth,
  [
    body('customerDetails.fullName').trim().notEmpty().withMessage('Full name is required'),
    body('customerDetails.mobile').trim().notEmpty().withMessage('Mobile number is required'),
    body('customerDetails.email').isEmail().withMessage('Valid email is required'),
    body('customerDetails.houseNumber').trim().notEmpty().withMessage('House number is required'),
    body('customerDetails.street').trim().notEmpty().withMessage('Street is required'),
    body('customerDetails.villageTown').trim().notEmpty().withMessage('Village / Town is required'),
    body('customerDetails.district').trim().notEmpty().withMessage('District is required'),
    body('customerDetails.state').trim().notEmpty().withMessage('State is required'),
    body('customerDetails.pincode').trim().notEmpty().withMessage('Pincode is required'),
    body('paymentMethod')
      .isIn(['Cash on Delivery', 'UPI', 'Online Payment'])
      .withMessage('Valid payment method is required'),
    body('items').isArray({ min: 1 }).withMessage('Order must include at least one product'),
    validateRequest,
  ],
  createOrder
);

router.get('/my-orders', protect, getMyOrders);
router.get('/track/:orderId', optionalAuth, trackOrder);
router.get('/:id/invoice', optionalAuth, downloadInvoice);
router.get('/:id', optionalAuth, getOrderById);

export default router;
