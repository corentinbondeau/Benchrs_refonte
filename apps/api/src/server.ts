import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Pool } from 'pg';

dotenv.config();

// ════════════════════════════════════════════════════════
// CONFIGURATION
// ════════════════════════════════════════════════════════

const app: Express = express();
const PORT = process.env.API_PORT || 3000;

// PostgreSQL Pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://benchrs_user:dev_password_local@localhost:5432/benchrs',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test database connection
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

// ════════════════════════════════════════════════════════
// MIDDLEWARE
// ════════════════════════════════════════════════════════

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`[${new Date().toISOString()}] ${req.method.toUpperCase()} ${req.path}`);
  next();
});

// ════════════════════════════════════════════════════════
// ROUTES
// ════════════════════════════════════════════════════════

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
  });
});

// Status endpoint with database check
app.get('/api/status', async (req: Request, res: Response) => {
  try {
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

// ════════════════════════════════════════════════════════
// PLACEHOLDER ROUTES (to be implemented in Phase 2+)
// ════════════════════════════════════════════════════════

// Auth routes
app.post('/api/auth/register', (req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented yet' });
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented yet' });
});

// Club routes
app.get('/api/clubs/:clubId', (req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented yet' });
});

app.post('/api/clubs', (req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented yet' });
});

// Team routes
app.get('/api/teams/:teamId', (req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented yet' });
});

app.post('/api/teams', (req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented yet' });
});

// Event routes
app.get('/api/events', (req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented yet' });
});

app.post('/api/events', (req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented yet' });
});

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
    const result = await pool.query('SELECT NOW()');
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
      console.log(`\n📚 Docs: http://localhost:${PORT}/docs (coming soon)`);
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
  pool.end().then(() => {
    console.log('Database pool closed');
    process.exit(0);
  });
});
