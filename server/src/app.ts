import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { getDatabaseStatus } from './config/db';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';
import { taskRouter } from './routes/task.routes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        const normalizedOrigin = origin.replace(/\/+$/, '');
        if (
          env.NODE_ENV !== 'production' ||
          env.allowedOrigins.includes('*') ||
          env.allowedOrigins.includes(normalizedOrigin)
        ) {
          callback(null, true);
          return;
        }
        callback(new Error(`Origin không được phép bởi chính sách CORS: ${origin}`));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      status: 'ok',
      database: getDatabaseStatus(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/tasks', taskRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
