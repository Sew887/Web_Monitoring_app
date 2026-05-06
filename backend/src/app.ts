import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import monitorRoutes from './routes/monitor.routes.js';
import { globalErrorHandler } from './middleware/error.middleware.js';

export function createApp(): Application {
  const app = express();

  // ─── Security & Parsing ────────────────────────────────────────────────────
  app.use(helmet());
  app.use(
    cors({
      origin: process.env['CORS_ORIGIN'] || 'http://localhost:5173',
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(morgan(process.env['NODE_ENV'] === 'production' ? 'combined' : 'dev'));

  // ─── Health Check ──────────────────────────────────────────────────────────
  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      service: 'UptimeGuard API',
      timestamp: new Date().toISOString(),
    });
  });

  // ─── API Routes ────────────────────────────────────────────────────────────
  app.use('/monitors', monitorRoutes);

  // ─── 404 Handler ──────────────────────────────────────────────────────────
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ success: false, message: 'Route not found' });
  });

  // ─── Global Error Handler (must be last) ──────────────────────────────────
  app.use(globalErrorHandler);

  return app;
}
