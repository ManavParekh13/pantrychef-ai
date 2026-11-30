import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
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

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS setup
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000', process.env.FRONTEND_URL || '*'],
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'PantryChef AI Backend',
    timestamp: new Date().toISOString(),
    aiProvider: process.env.GEMINI_API_KEY ? 'Gemini 1.5 Flash' : process.env.OPENAI_API_KEY ? 'OpenAI GPT-4o-mini' : 'Built-in Intelligent Synthesizer',
    database: 'PostgreSQL + Prisma'
  });
});

// API Routes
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

// Global Error Handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Server error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {})
  });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`\n🍳 ═══════════════════════════════════════════════════`);
    console.log(`   PantryChef AI Backend Server is live!`);
    console.log(`   URL: http://localhost:${PORT}`);
    console.log(`   Health Check: http://localhost:${PORT}/api/health`);
    console.log(`═══════════════════════════════════════════════════\n`);
  });
}

export default app;
