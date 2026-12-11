import { AppError } from '../../utils/AppError.js';
import { findProfileById } from '../profiles/profiles.repository.js';
import {
  findWallPosts,
  findWallPostById,
  createWallPost,
  deleteWallPost,
  type WallPostRow,
} from './wall.repository.js';
import { type CreateWallPostDto } from './wall.validator.js';

export async function listWall(rawLimit: unknown): Promise<WallPostRow[]> {
  const parsed = typeof rawLimit === 'string' ? parseInt(rawLimit, 10) : 60;
  const limit = Number.isFinite(parsed) ? Math.min(Math.max(parsed, 1), 100) : 60;
  return findWallPosts(limit);
}

export async function addWallPost(userId: string, dto: CreateWallPostDto): Promise<WallPostRow> {
  const profile = await findProfileById(userId);
  if (!profile) throw new AppError('Profile not found', 404);

  return createWallPost({
    authorId: profile.id,
    nickname: (profile.display_name || profile.username).slice(0, 24),
    message: dto.message,
    drawing: dto.drawing ?? null,
  });
}

export async function removeWallPost(userId: string, id: string): Promise<void> {
  const post = await findWallPostById(id);
  if (!post) throw new AppError('Wall post not found', 404);

  const profile = await findProfileById(userId);
  if (!profile || !post.author_id || post.author_id !== profile.id) {
    throw new AppError('Forbidden', 403);
  }
  await deleteWallPost(id);
}
