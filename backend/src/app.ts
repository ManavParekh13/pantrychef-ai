import { config } from './config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/authRoutes';
import preferenceRoutes from './routes/preferenceRoutes';
import pantryRoutes from './routes/pantryRoutes';
import recommendationRoutes from './routes/recommendationRoutes';
import recipeRoutes from './routes/recipeRoutes';
import favoriteRoutes from './routes/favoriteRoutes';
import mealPlanRoutes from './routes/mealPlanRoutes';
import groceryRoutes from './routes/groceryRoutes';
import youtubeRoutes from './routes/youtubeRoutes';
import sustainabilityRoutes from './routes/sustainabilityRoutes';
import { repo } from './repositories';
import { geminiClient } from './ai/geminiClient';

const app = express();

// Vercel / Render sit behind one proxy hop; needed for per-IP rate limits.
app.set('trust proxy', 1);
app.disable('x-powered-by');

// CORS: only the configured frontend origin(s). Requests without an Origin
// header (curl, uptime checks, server-to-server) are not affected by CORS.
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || config.allowedOrigins.includes(origin)) return cb(null, true);
    return cb(null, false);
  }
}));

app.use(express.json({ limit: '1mb' }));

/**
 * Liveness + one cheap DB query, so the daily uptime check also counts as
 * real database activity. 503 when the database is unreachable.
 */
const health: express.RequestHandler = async (_req, res) => {
  let db: 'ok' | 'down' = 'down';
  try {
    await Promise.race([
      repo.ping(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('db ping timeout')), 5000))
    ]);
    db = 'ok';
  } catch (err) {
    console.error('[health] database check failed:', err instanceof Error ? err.message : err);
  }
  res.status(db === 'ok' ? 200 : 503).json({
    status: db === 'ok' ? 'ok' : 'error',
    db,
    version: config.version,
    store: repo.kind,
    ai: { configured: geminiClient.isConfigured(), model: geminiClient.isConfigured() ? geminiClient.model() : null }
  });
};
app.get('/api/health', health);
app.get('/health', health);

// Basic abuse protection. Limits are per instance (serverless instances do not
// share counters), which is fine for a portfolio demo.
const isTest = process.env.NODE_ENV === 'test';
const limiter = (windowMs: number, limit: number) =>
  rateLimit({ windowMs, limit, standardHeaders: 'draft-7', legacyHeaders: false, skip: () => isTest,
    message: { error: 'Too many requests, please slow down.' } });
app.use('/api/auth', limiter(15 * 60 * 1000, 50));
app.use('/api/pantry/scan-image', limiter(60 * 60 * 1000, 20));
app.use('/api/recipes/generate', limiter(60 * 60 * 1000, 30));
app.use('/api', limiter(60 * 1000, 300));

app.use('/api/auth', authRoutes);
app.use('/api/preferences', preferenceRoutes);
app.use('/api/pantry', pantryRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/meal-plan', mealPlanRoutes);
app.use('/api/grocery', groceryRoutes);
app.use('/api/youtube', youtubeRoutes);
app.use('/api/sustainability', sustainabilityRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

// Global error handler: never leak stack traces outside development.
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error('Server error:', err);
  res.status(status).json({
    error: status >= 500 ? 'Internal Server Error' : err.message,
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {})
  });
});

export default app;
