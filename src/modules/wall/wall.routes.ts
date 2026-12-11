import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { validate } from '../../middlewares/validate.middleware.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { createWallPostSchema } from './wall.validator.js';
import { listWallHandler, createWallPostHandler, deleteWallPostHandler } from './wall.controller.js';

export const wallRouter = Router();

// Para escribir en el muro hay que tener cuenta; además hay tope por IP para evitar spam.
const wallPostLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 1000 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { message: 'Too many wall posts, try again in a few minutes.' } },
});

wallRouter.get('/', listWallHandler);
wallRouter.post('/', wallPostLimiter, requireAuth, validate(createWallPostSchema), createWallPostHandler);
wallRouter.delete('/:id', requireAuth, deleteWallPostHandler);
