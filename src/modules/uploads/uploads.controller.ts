import { type Request, type Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { AppError } from '../../utils/AppError.js';
import * as uploadsService from './uploads.service.js';

export const uploadImageHandler = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new AppError('Unauthorized', 401);
  const result = await uploadsService.uploadImage(req.user.id, req.body);
  res.status(201).json({ data: result });
});
