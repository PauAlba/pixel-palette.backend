import { randomUUID } from 'crypto';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import { logger } from '../../config/logger.js';
import { detectImageType } from './uploads.utils.js';

const BUCKET = 'images';
export const MAX_UPLOAD_BYTES = 1024 * 1024; // 1 MB

export async function uploadImage(userId: string, body: unknown): Promise<{ url: string }> {
  if (!env.SUPABASE_URL || !env.SUPABASE_SECRET_KEY) {
    throw new AppError('Image uploads are not configured', 503);
  }
  if (!Buffer.isBuffer(body) || body.length === 0) {
    throw new AppError('Send the image as the request body (jpeg, png, webp or gif, max 1 MB)', 400);
  }
  if (body.length > MAX_UPLOAD_BYTES) throw new AppError('Image is larger than 1 MB', 413);

  const type = detectImageType(body);
  if (!type) throw new AppError('File is not a valid jpeg, png, webp or gif image', 415);

  const base = env.SUPABASE_URL.replace(/\/+$/, '');
  const path = `${userId}/${randomUUID()}.${type.ext}`;

  const headers: Record<string, string> = {
    apikey: env.SUPABASE_SECRET_KEY,
    'Content-Type': type.mime,
    'Cache-Control': 'max-age=31536000',
    'x-upsert': 'false',
  };
  // Las llaves antiguas (service_role) son JWT y van también como Bearer; las nuevas sb_secret_ solo van en apikey.
  if (env.SUPABASE_SECRET_KEY.startsWith('eyJ')) headers['Authorization'] = `Bearer ${env.SUPABASE_SECRET_KEY}`;

  const res = await fetch(`${base}/storage/v1/object/${BUCKET}/${path}`, {
    method: 'POST',
    headers,
    body: new Uint8Array(body),
  });

  if (!res.ok) {
    logger.error({ status: res.status, detail: await res.text().catch(() => '') }, 'Supabase Storage upload failed');
    throw new AppError('Could not store the image', 502);
  }

  return { url: `${base}/storage/v1/object/public/${BUCKET}/${path}` };
}
