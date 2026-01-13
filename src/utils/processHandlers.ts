import logger from './logger';
import database from '../config/database';

let isShuttingDown = false;

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: Error | unknown, promise: Promise<unknown>) => {
  logger.error('Unhandled Rejection at:', { promise, reason });
  // Don't exit, just log - let the app continue running
  // Only exit if it's a critical error
  if (reason && typeof reason === 'object' && 'message' in reason) {
    const message = String(reason.message);
    // Only exit on critical database connection errors during startup
    if (message.includes('ECONNREFUSED') && !isShuttingDown) {
      logger.error('Critical database connection error, exiting...');
      process.exit(1);
    }
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception:', error);
  // For uncaught exceptions, we should exit after cleanup
  gracefulShutdown('uncaughtException');
});

// Graceful shutdown handler
const gracefulShutdown = async (signal: string): Promise<void> => {
  // Prevent multiple shutdown attempts
  if (isShuttingDown) {
    logger.warn('Shutdown already in progress, ignoring signal:', signal);
    return;
  }

  isShuttingDown = true;
  logger.info(`${signal} received. Starting graceful shutdown...`);

  try {
    await database.disconnect();
    logger.info('Database disconnected');
    process.exit(0);
  } catch (error) {
    logger.error('Error during shutdown:', error);
    process.exit(1);
  }
};

// Handle termination signals
process.on('SIGTERM', () => {
  gracefulShutdown('SIGTERM');
});

process.on('SIGINT', () => {
  gracefulShutdown('SIGINT');
});
