import { Router, Request, Response } from 'express';
import database from '../config/database';
import config from '../config/env';

const router = Router();

router.get('/health', async (req: Request, res: Response) => {
  const healthCheck = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.nodeEnv,
    version: process.env.npm_package_version || '1.0.0',
    checks: {
      database: database.getConnectionStatus() ? 'connected' : 'disconnected',
      memory: {
        used: Math.round((process.memoryUsage().heapUsed / 1024 / 1024) * 100) / 100,
        total: Math.round((process.memoryUsage().heapTotal / 1024 / 1024) * 100) / 100,
      },
    },
  };

  const statusCode = healthCheck.checks.database === 'connected' ? 200 : 503;
  res.status(statusCode).json(healthCheck);
});

router.get('/ready', async (req: Request, res: Response) => {
  const isReady = database.getConnectionStatus();
  res.status(isReady ? 200 : 503).json({
    ready: isReady,
    timestamp: new Date().toISOString(),
  });
});

router.get('/live', (req: Request, res: Response) => {
  res.status(200).json({
    live: true,
    timestamp: new Date().toISOString(),
  });
});

export default router;


