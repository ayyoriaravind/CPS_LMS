import './loadEnv';

import express from 'express';
import cors from 'cors';
import path from 'path';
import apiRouter from './routes';
import prisma from './config/db';
import { errorMiddleware, notFoundMiddleware } from './middleware/errorMiddleware';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Validate required environment variables early
const requiredEnv = ['DATABASE_URL', 'JWT_SECRET'] as const;
const missingEnv = requiredEnv.filter((key) => !process.env[key]);
if (missingEnv.length > 0) {
  console.error(
    `[startup] Missing required environment variables: ${missingEnv.join(', ')}`
  );
  console.error('[startup] Copy env_template to .env or run: npm run setup');
  process.exit(1);
}

// Enable CORS — allow Vite dev server in development, all origins in production
const corsOptions =
  process.env.NODE_ENV === 'production'
    ? {}
    : { origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] };
app.use(cors(corsOptions));

// Parse JSON request bodies
app.use(express.json());

// Simple logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[HTTP] ${req.method} ${req.originalUrl} - Status: ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// Base API route
app.use('/api', apiRouter);

// Health check endpoint (root-level alias)
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'CPS LMS API Server is running smoothly',
    timestamp: new Date().toISOString(),
  });
});

// In production, serve the React build and handle client-side routing
if (process.env.NODE_ENV === 'production') {
  const clientDist = path.join(__dirname, '..', '..', 'cps_lms_client', 'dist');
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
} else {
  // Catch-all route not found middleware (dev only — in prod the SPA handles unknown routes)
  app.use(notFoundMiddleware);
}

// Global error handling middleware
app.use(errorMiddleware);

async function startServer(): Promise<void> {
  try {
    await prisma.$connect();
    console.log('[startup] Database connected');
  } catch (err) {
    console.error('[startup] Database connection failed');
    console.error(err);
    console.error('[startup] Run: npm run setup');
    process.exit(1);
  }

  const server = app.listen(PORT, () => {
    console.log(`=========================================`);
    console.log(`CPS LMS Server running in ${process.env.NODE_ENV || 'development'} mode`);
    console.log(`Listening on port ${PORT}`);
    console.log(`API URL: http://localhost:${PORT}/api`);
    console.log(`Health:  http://localhost:${PORT}/api/health`);
    console.log(`=========================================`);
  });

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[startup] Port ${PORT} is already in use. Stop the other process or set PORT in .env`);
    } else {
      console.error('[startup] Server failed to start:', err.message);
    }
    process.exit(1);
  });

  // Handle unhandled rejections
  process.on('unhandledRejection', (reason: unknown) => {
    console.error('UNHANDLED REJECTION! Shutting down...');
    console.error(reason);
    server.close(() => {
      process.exit(1);
    });
  });

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    console.log(`[shutdown] ${signal} received — closing server`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer();
