import express from 'express';
import {
  getDashboardStats,
  getAdminProducts,
  getAllOrders,
  updateOrderStatus,
  getCustomers,
  getCustomerOrders,
  getWholesaleEnquiries,
  updateWholesaleEnquiry,
  getAdminReviews,
  updateReviewStatus,
  deleteReview,
  getContactMessages,
  updateContactStatus,
  updateWebsiteSettings,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/products', getAdminProducts);
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.get('/customers', getCustomers);
router.get('/customers/:id/orders', getCustomerOrders);
router.get('/wholesale', getWholesaleEnquiries);
router.put('/wholesale/:id', updateWholesaleEnquiry);
router.get('/reviews', getAdminReviews);
router.put('/reviews/:id', updateReviewStatus);
router.delete('/reviews/:id', deleteReview);
router.get('/contacts', getContactMessages);
router.put('/contacts/:id', updateContactStatus);
router.put('/settings', updateWebsiteSettings);

export default router;
