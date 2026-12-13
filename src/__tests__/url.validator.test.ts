import { describe, it, expect } from 'vitest';
import { createPostSchema, updatePostSchema } from '../modules/posts/posts.validator.js';
import { updateProfileSchema } from '../modules/profiles/profiles.validator.js';
import { upsertThemeSchema } from '../modules/themes/themes.validator.js';

const bad = ['javascript:alert(1)', 'data:text/html;base64,PHNjcmlwdD4=', 'http://example.com/a.png', 'file:///etc/passwd', 'https://user:pass@example.com/a.png', 'ftp://example.com/a.png'];
const good = ['https://example.com/a.png', 'https://xyz.supabase.co/storage/v1/object/public/images/u/1.webp'];

describe('URLs solo https', () => {
  it.each(bad)('rechaza %s en image_url, avatar_url y musicUrl', (url) => {
    expect(createPostSchema.safeParse({ content: 'x', image_url: url }).success).toBe(false);
    expect(updatePostSchema.safeParse({ image_url: url }).success).toBe(false);
    expect(updateProfileSchema.safeParse({ avatar_url: url }).success).toBe(false);
    expect(upsertThemeSchema.safeParse({ musicUrl: url }).success).toBe(false);
  });
  it.each(good)('acepta %s', (url) => {
    expect(createPostSchema.safeParse({ content: 'x', image_url: url }).success).toBe(true);
    expect(updateProfileSchema.safeParse({ avatar_url: url }).success).toBe(true);
    expect(upsertThemeSchema.safeParse({ musicUrl: url }).success).toBe(true);
  });
  it('musicUrl vacío sigue siendo válido', () => {
    expect(upsertThemeSchema.safeParse({ musicUrl: '' }).success).toBe(true);
  });
});
