/**
 * Test helper: creates the Express app instance for testing without starting a live server.
 * We import the router directly and mount it, bypassing live external service calls
 * by running in test mode (NODE_ENV=test).
 */
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { apiRouter } from '../../server/src/routes/api.js';

export async function createApp() {
  const app = express();

  // Mirror the production setup exactly
  app.use(helmet({ contentSecurityPolicy: false }));

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }
        const allowedOrigins = new Set([
          'http://localhost:5173',
          'http://127.0.0.1:5173',
          'http://localhost:3001',
          'https://aqi-1pax.onrender.com',
        ]);
        if (
          allowedOrigins.has(origin) ||
          /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)
        ) {
          callback(null, true);
          return;
        }
        callback(new Error(`CORS origin not allowed: ${origin}`));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '1mb' }));

  // Handle JSON parse errors and body-too-large before they become 500s
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (err && typeof err === 'object') {
        const e = err as { type?: string; status?: number; statusCode?: number };
        if (e.type === 'entity.parse.failed') {
          res.status(400).json({ error: 'Invalid JSON in request body' });
          return;
        }
        if (e.status === 413 || e.statusCode === 413 || e.type === 'entity.too.large') {
          res.status(413).json({ error: 'Request body too large' });
          return;
        }
        // CORS rejection → 403 instead of 500
        const msg = (e as { message?: string }).message || '';
        if (msg.startsWith('CORS origin not allowed')) {
          res.status(403).json({ error: msg });
          return;
        }
      }
      next(err);
    }
  );

  // Generous rate limit for tests
  const testLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 1000,
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use('/api', testLimiter, apiRouter);

  // Generic error handler
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      res.status(500).json({ error: 'Internal server error' });
    }
  );

  return app;
}
