import { describe, it, expect } from 'vitest';
import { createWallPostSchema } from '../modules/wall/wall.validator.js';
import { upsertThemeSchema } from '../modules/themes/themes.validator.js';

const stroke = { c: '#ff00aa', w: 4, p: [[1, 2], [3, 4]] };

describe('wall validator', () => {
  it('rechaza un post vacío', () => {
    expect(createWallPostSchema.safeParse({}).success).toBe(false);
  });
  it('acepta solo mensaje', () => {
    expect(createWallPostSchema.safeParse({ message: 'hola' }).success).toBe(true);
  });
  it('acepta solo dibujo', () => {
    expect(createWallPostSchema.safeParse({ drawing: [stroke] }).success).toBe(true);
  });
  it('rechaza mensajes de más de 200 caracteres', () => {
    expect(createWallPostSchema.safeParse({ message: 'a'.repeat(201) }).success).toBe(false);
  });
  it('rechaza colores que no son hex', () => {
    expect(createWallPostSchema.safeParse({ drawing: [{ ...stroke, c: 'red' }] }).success).toBe(false);
  });
  it('rechaza puntos fuera del lienzo', () => {
    expect(createWallPostSchema.safeParse({ drawing: [{ ...stroke, p: [[999, 2]] }] }).success).toBe(false);
  });
  it('rechaza dibujos con demasiados puntos en total', () => {
    const big = Array.from({ length: 5 }, () => ({ ...stroke, p: Array.from({ length: 1500 }, () => [1, 1]) }));
    expect(createWallPostSchema.safeParse({ drawing: big }).success).toBe(false);
  });
});

describe('theme validator', () => {
  it('acepta colores de tarjetas y patrón glitter', () => {
    const r = upsertThemeSchema.safeParse({ backgroundPattern: 'glitter', cardColor: '#112233', titleColor: '#aabbcc' });
    expect(r.success).toBe(true);
  });
  it('rechaza el patrón ps2 (ya no existe)', () => {
    expect(upsertThemeSchema.safeParse({ backgroundPattern: 'ps2' }).success).toBe(false);
  });
  it('rechaza esquemas peligrosos en musicUrl', () => {
    expect(upsertThemeSchema.safeParse({ musicUrl: 'javascript:alert(1)' }).success).toBe(false);
  });
  it('rechaza colores inyectando CSS', () => {
    expect(upsertThemeSchema.safeParse({ cardColor: 'red;background:url(x)' }).success).toBe(false);
  });
});
