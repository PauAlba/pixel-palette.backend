import { pgPool } from '../../config/db.js';

export interface WallPostRow {
  id: string;
  nickname: string;
  message: string;
  drawing: unknown[] | null;
  created_at: Date;
  author_id: string | null;
  author_username: string | null;
}

const SELECT_WALL = `
  SELECT w.id, w.nickname, w.message, w.drawing, w.created_at, w.author_id,
         p.username AS author_username
  FROM wall_posts w
  LEFT JOIN profiles p ON p.id = w.author_id`;

export async function findWallPosts(limit: number): Promise<WallPostRow[]> {
  const result = await pgPool.query<WallPostRow>(
    `${SELECT_WALL} ORDER BY w.created_at DESC LIMIT $1`,
    [limit],
  );
  return result.rows;
}

export async function findWallPostById(id: string): Promise<WallPostRow | null> {
  const result = await pgPool.query<WallPostRow>(`${SELECT_WALL} WHERE w.id = $1`, [id]);
  return result.rows[0] ?? null;
}

export async function createWallPost(input: {
  authorId: string | null;
  nickname: string;
  message: string;
  drawing: unknown[] | null;
}): Promise<WallPostRow> {
  const inserted = await pgPool.query<{ id: string }>(
    `INSERT INTO wall_posts (author_id, nickname, message, drawing)
     VALUES ($1, $2, $3, $4::jsonb)
     RETURNING id`,
    [input.authorId, input.nickname, input.message, input.drawing ? JSON.stringify(input.drawing) : null],
  );
  const row = await findWallPostById(inserted.rows[0]!.id);
  return row!;
}

export async function deleteWallPost(id: string): Promise<void> {
  await pgPool.query('DELETE FROM wall_posts WHERE id = $1', [id]);
}
