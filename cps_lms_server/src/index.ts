import dotenv from 'dotenv';
// Load environment variables before importing other local modules
dotenv.config();

import express from 'express';
import cors from 'cors';
import path from 'path';
import apiRouter from './routes';
import { errorMiddleware, notFoundMiddleware } from './middleware/errorMiddleware';

const app = express();
const PORT = process.env.PORT || 5000;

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

// Health check endpoint
app.get('/health', (req, res) => {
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

// Start listening
const server = app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(`🚀 CPS LMS Server running in ${process.env.NODE_ENV || 'development'} mode`);
  console.log(`🔌 Listening on port ${PORT}`);
  console.log(`🔗 API URL: http://localhost:${PORT}/api`);
  console.log(`=========================================`);
});

// Handle unhandled rejections and uncaught exceptions
process.on('unhandledRejection', (err: Error) => {
  console.error('UNHANDLED REJECTION! 💥 Shutting down...');
  console.error(err.name, err.message, err.stack);
  server.close(() => {
    process.exit(1);
  });
});

process.on('uncaughtException', (err: Error) => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error(err.name, err.message, err.stack);
  process.exit(1);
});
