import express from 'express';
import { body } from 'express-validator';
import { createContactMessage } from '../controllers/contactController.js';
import { validateRequest } from '../middleware/errorMiddleware.js';

const router = express.Router();

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('message').trim().notEmpty().withMessage('Message is required'),
    validateRequest,
  ],
  createContactMessage
);

export default router;
