import express, { type Request, type Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import hpp from 'hpp';
import rateLimit from 'express-rate-limit';
import pinoHttp from 'pino-http';
import { randomUUID } from 'crypto';
import { isPgHealthy, isMongoHealthy, pgPool } from './config/db.js';
import { UserTheme } from './models/mongo/userTheme.model.js';
import { env } from './config/env.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { profilesRouter } from './modules/profiles/profiles.routes.js';
import { followersRouter } from './modules/followers/followers.routes.js';
import { postsRouter } from './modules/posts/posts.routes.js';
import { commentsRouter } from './modules/comments/comments.routes.js';
import { notificationsRouter } from './modules/notifications/notifications.routes.js';
import { themesRouter } from './modules/themes/themes.routes.js';
import { guestbookRouter } from './modules/guestbook/guestbook.routes.js';
import { wallRouter } from './modules/wall/wall.routes.js';
import { uploadsRouter } from './modules/uploads/uploads.routes.js';
import { errorMiddleware } from './middlewares/error.middleware.js';

export const app = express();

// Render pone un proxy delante: sin esto todas las visitas parecen la misma IP y comparten el rate limit.
app.set('trust proxy', 1);

// ─── Security & parsing middlewares ──────────────────────────────────────────
app.use(helmet());
app.use(hpp()); // Prevent HTTP Parameter Pollution

const allowedOrigins = env.CORS_ORIGINS.split(',').map((o) => o.trim());
app.use(
  cors({
    origin: env.CORS_ORIGINS === '*' ? '*' : allowedOrigins,
  }),
);

// Global rate limiter
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100, // Limit each IP to 100 requests per `window`
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Request logger ───────────────────────────────────────────────────────────
app.use(
  (pinoHttp as any)({
    level: process.env.VITEST === 'true' || env.NODE_ENV === 'test' ? 'silent' : env.NODE_ENV === 'production' ? 'info' : 'debug',
    redact: [
      'req.headers.authorization',
      'req.headers.cookie',
      'req.body.password',
      'body.password',
      'password',
      'token',
      'accessToken',
      'refreshToken'
    ],
    genReqId: function (req: Request) {
      return req.headers['x-correlation-id'] || randomUUID();
    },
    customProps: (req: Request) => {
      // Add userId to logs if available from auth middleware
      return req.user ? { userId: req.user.id } : {};
    },
  })
);

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', async (_req: Request, res: Response) => {
  const [pgOk, mongoOk] = await Promise.all([isPgHealthy(), Promise.resolve(isMongoHealthy())]);
  const status = pgOk && mongoOk ? 'ok' : 'degraded';

  res.status(pgOk && mongoOk ? 200 : 503).json({
    status,
    timestamp: new Date().toISOString(),
    db: {
      postgres: pgOk ? 'connected' : 'error',
      mongo: mongoOk ? 'connected' : 'error',
    },
  });
});

// ─── Keep-alive: lectura real en ambas bases (la usa el workflow diario de GitHub Actions) ──
app.get('/api/keepalive', async (_req: Request, res: Response) => {
  try {
    await pgPool.query('SELECT 1 FROM profiles LIMIT 1');
    await UserTheme.findOne().select('_id').lean();
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  } catch {
    res.status(503).json({ status: 'error' });
  }
});

// ─── API routes ───────────────────────────────────────────────────────────────
app.use('/api/auth', authRouter);
app.use('/api/profiles', profilesRouter);
app.use('/api/followers', followersRouter);
app.use('/api/posts', postsRouter);
app.use('/api/comments', commentsRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/themes', themesRouter);
app.use('/api/guestbook', guestbookRouter);
app.use('/api/wall', wallRouter);
app.use('/api/uploads', uploadsRouter);

// ─── 404 handler ─────────────────────────────────────────────────────────────
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: { message: 'Not Found', code: 'NOT_FOUND' } });
});

// ─── Error middleware (must be last) ─────────────────────────────────────────
app.use(errorMiddleware);
