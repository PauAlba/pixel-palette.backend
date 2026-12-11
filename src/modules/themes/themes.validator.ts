import { z } from 'zod';
import { BACKGROUND_PATTERNS, FONT_FAMILIES } from '../../models/mongo/userTheme.model.js';

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Invalid color');

export const upsertThemeSchema = z.object({
  customCss: z.string().max(10000).default(''),
  backgroundPattern: z.enum(BACKGROUND_PATTERNS).default('none'),
  musicUrl: z
    .string()
    .url('Invalid URL')
    .refine((u) => /^https?:\/\//i.test(u), 'URL must start with http:// or https://')
    .or(z.literal(''))
    .default(''),
  backgroundColor: hexColor.or(z.literal('')).default(''),
  textColor: hexColor.or(z.literal('')).default(''),
  accentColor: hexColor.or(z.literal('')).default(''),
  linkColor: hexColor.or(z.literal('')).default(''),
  fontFamily: z.enum(FONT_FAMILIES).or(z.literal('')).default(''),
  cardColor: hexColor.or(z.literal('')).default(''),
  cardTextColor: hexColor.or(z.literal('')).default(''),
  titleColor: hexColor.or(z.literal('')).default(''),
  titleTextColor: hexColor.or(z.literal('')).default(''),
  borderColor: hexColor.or(z.literal('')).default(''),
});

export type UpsertThemeDto = z.infer<typeof upsertThemeSchema>;
