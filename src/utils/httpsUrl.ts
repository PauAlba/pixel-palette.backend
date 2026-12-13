import { z } from 'zod';

// Solo https, sin usuario/contraseña en la URL. Bloquea javascript:, data:, file:, http: y similares.
export const httpsUrl = z
  .string()
  .max(500, 'URL too long')
  .url('Invalid URL')
  .refine((value) => {
    try {
      const u = new URL(value);
      return u.protocol === 'https:' && !u.username && !u.password;
    } catch {
      return false;
    }
  }, 'URL must start with https://');
