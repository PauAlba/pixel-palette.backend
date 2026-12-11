import { type Request, type Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { AppError } from '../../utils/AppError.js';
import { type CreateWallPostDto } from './wall.validator.js';
import * as wallService from './wall.service.js';

export const listWallHandler = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const posts = await wallService.listWall(req.query['limit']);
  res.status(200).json({ data: posts });
});

export const createWallPostHandler = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new AppError('Unauthorized', 401);
  const post = await wallService.addWallPost(req.user.id, req.body as CreateWallPostDto);
  res.status(201).json({ data: post });
});

export const deleteWallPostHandler = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) throw new AppError('Unauthorized', 401);
  const { id } = req.params as { id: string };
  await wallService.removeWallPost(req.user.id, id);
  res.status(204).send();
});
