import { describe, it, expect } from 'vitest';
import { detectImageType } from '../modules/uploads/uploads.utils.js';

const pad = (b: number[]) => Buffer.from([...b, ...new Array(16).fill(0)]);

describe('detectImageType', () => {
  it('reconoce jpeg', () => expect(detectImageType(pad([0xff, 0xd8, 0xff, 0xe0]))?.mime).toBe('image/jpeg'));
  it('reconoce png', () => expect(detectImageType(pad([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))?.mime).toBe('image/png'));
  it('reconoce gif', () => expect(detectImageType(Buffer.from('GIF89a' + '\0'.repeat(10)))?.mime).toBe('image/gif'));
  it('reconoce webp', () => expect(detectImageType(Buffer.from('RIFF\0\0\0\0WEBPVP8 '))?.mime).toBe('image/webp'));
  it('rechaza html disfrazado de imagen', () => expect(detectImageType(Buffer.from('<html><script>alert(1)</script>'))).toBeNull());
  it('rechaza svg (puede traer scripts)', () => expect(detectImageType(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'))).toBeNull());
  it('rechaza archivos muy cortos', () => expect(detectImageType(Buffer.from([0xff, 0xd8]))).toBeNull());
});
