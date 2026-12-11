import { z } from 'zod';

// Un dibujo es una lista de trazos. Cada trazo: color hex, grosor y puntos [x, y] en un lienzo de 400x300.
const pointSchema = z.tuple([z.number().int().min(0).max(400), z.number().int().min(0).max(300)]);

const strokeSchema = z.object({
  c: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Invalid color'),
  w: z.number().int().min(1).max(24),
  p: z.array(pointSchema).min(1).max(1500),
});

export const createWallPostSchema = z
  .object({
    message: z.string().trim().max(200).default(''),
    drawing: z.array(strokeSchema).min(1).max(80).optional(),
  })
  .superRefine((val, ctx) => {
    if (!val.message && !val.drawing) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Write something or draw something' });
    }
    if (val.drawing) {
      const totalPoints = val.drawing.reduce((sum, s) => sum + s.p.length, 0);
      if (totalPoints > 6000) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Drawing is too complex' });
      }
    }
  });

export type CreateWallPostDto = z.infer<typeof createWallPostSchema>;
