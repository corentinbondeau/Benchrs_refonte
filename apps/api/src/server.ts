import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Database } from '@benchrs/data/db/database';
import { authMiddleware, errorHandler, loggerMiddleware } from './middleware';

// Routes
import authRoutes from './routes/auth';
import clubsRoutes from './routes/clubs';
import teamsRoutes from './routes/teams';
import eventsRoutes from './routes/events';

dotenv.config();

// ════════════════════════════════════════════════════════
// CONFIGURATION
// ════════════════════════════════════════════════════════

const app: Express = express();
const PORT = process.env.API_PORT || 3000;

// ════════════════════════════════════════════════════════
// MIDDLEWARE
// ════════════════════════════════════════════════════════

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(loggerMiddleware);

// ════════════════════════════════════════════════════════
// ROUTES
// ════════════════════════════════════════════════════════

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '2.0.0',
    environment: process.env.NODE_ENV || 'development',
  });
});

// Status endpoint with database check
app.get('/api/status', async (req: Request, res: Response) => {
  try {
    const pool = await Database.getPool();
    const result = await pool.query('SELECT NOW()');
    res.json({
      status: 'ok',
      database: 'connected',
      timestamp: result.rows[0].now,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      database: 'disconnected',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/clubs', authMiddleware, clubsRoutes);
app.use('/api/teams', authMiddleware, teamsRoutes);
app.use('/api/events', authMiddleware, eventsRoutes);

// ════════════════════════════════════════════════════════
// ERROR HANDLER
// ════════════════════════════════════════════════════════

app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not found',
    path: req.path,
  });
});

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('[ERROR]', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// ════════════════════════════════════════════════════════
// START SERVER
// ════════════════════════════════════════════════════════

const startServer = async () => {
  try {
    // Test database connection
    const pool = await Database.getPool();
    await pool.query('SELECT NOW()');
    console.log('✅ PostgreSQL connected');

    // Start listening
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📊 Database: Connected`);
      console.log(`🔐 Node.js: ${process.version}`);
      console.log(`⚙️  Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`\n📡 API Endpoints:`);
      console.log(`   - GET  /health`);
      console.log(`   - GET  /api/status`);
      console.log(`   - POST /api/auth/register`);
      console.log(`   - POST /api/auth/login`);
      console.log(`   - GET  /api/clubs/:clubId`);
      console.log(`   - GET  /api/teams/:teamId`);
      console.log(`   - GET  /api/events/:eventId`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  Database.closePool().then(() => {
    console.log('Database pool closed');
    process.exit(0);
  });
});
