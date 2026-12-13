import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import { pgPool } from '../config/db.js';

describe('Themes API', () => {
  let token: string;
  const stamp = Date.now();
  const user = { email: `theme_${stamp}@test.com`, password: 'Password123', username: `theme_${stamp}`, display_name: 'Theme' };

  beforeAll(async () => {
    const res = await request(app).post('/api/auth/signup').send(user);
    token = res.body.data.accessToken;
  });

  afterAll(async () => {
    await pgPool.query('DELETE FROM users WHERE email = $1', [user.email]);
  });

  it('guarda el tema y lo devuelve al consultarlo por username (con colores y tarjetas)', async () => {
    const put = await request(app)
      .put('/api/themes/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ backgroundPattern: 'leopard', backgroundColor: '#f6c77b', accentColor: '#4a2200', cardColor: '#fff0f5', titleColor: '#aa2266' });
    expect(put.status).toBe(200);

    const get = await request(app).get(`/api/themes/${user.username}`);
    expect(get.status).toBe(200);
    expect(get.body.data.backgroundPattern).toBe('leopard');
    expect(get.body.data.accentColor).toBe('#4a2200');
    expect(get.body.data.cardColor).toBe('#fff0f5');
  });

  it('responde 404 si el usuario no existe', async () => {
    const res = await request(app).get('/api/themes/usuario_que_no_existe_123');
    expect(res.status).toBe(404);
  });
});
