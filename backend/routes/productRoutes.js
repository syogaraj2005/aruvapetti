import express from 'express';
import { body } from 'express-validator';
import {
  getCategories,
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
} from '../controllers/productController.js';
import { protect, authorize, optionalAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/errorMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/categories', getCategories);
router.post('/upload', protect, authorize('admin'), upload.array('images', 6), uploadProductImages);

router.get('/', getProducts);
router.get('/:id', optionalAuth, getProductById);

router.post(
  '/',
  protect,
  authorize('admin'),
  upload.array('imageFiles', 6),
  [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('shortDescription').trim().notEmpty().withMessage('Short description is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    validateRequest,
  ],
  createProduct
);

router.put('/:id', protect, authorize('admin'), upload.array('imageFiles', 6), updateProduct);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

export default router;
