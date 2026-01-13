import './utils/processHandlers'; // Must be first
import app from './app';
import database from './config/database';
import config from './config/env';
import logger from './utils/logger';

const startServer = async (): Promise<void> => {
  try {
    // Connect to database
    await database.connect();

    // Start server
    const server = app.listen(config.port, () => {
      logger.info(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
      logger.info(`Health check available at http://localhost:${config.port}/health`);
    });

    // Handle server errors
    server.on('error', (err: NodeJS.ErrnoException) => {
      logger.error('Server error:', err);
      // Only exit for fatal errors
      if (err.code === 'EADDRINUSE' || err.code === 'EACCES') {
        process.exit(1);
      }
    });

    // Graceful shutdown is handled by processHandlers
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
