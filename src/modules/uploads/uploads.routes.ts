import express, { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { uploadImageHandler } from './uploads.controller.js';
import { MAX_UPLOAD_BYTES } from './uploads.service.js';

export const uploadsRouter = Router();

const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 1000 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { message: 'Too many uploads, try again later.' } },
});

// El cuerpo es la imagen en binario (el tipo real se valida por sus primeros bytes).
uploadsRouter.post(
  '/',
  uploadLimiter,
  requireAuth,
  express.raw({ type: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], limit: MAX_UPLOAD_BYTES }),
  uploadImageHandler,
);
