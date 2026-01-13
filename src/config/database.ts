import { Pool, PoolClient, PoolConfig, QueryResult, QueryResultRow } from 'pg';
import logger from '../utils/logger';
import config from './env';

let pool: Pool | undefined;
let isConnected = false;
let isDisconnecting = false;
let isConnecting = false;
let reconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 5;

export const connect = async (): Promise<void> => {
  // If we're disconnecting, don't try to connect
  if (isDisconnecting) {
    throw new Error('Cannot connect while disconnecting');
  }

  // If already connecting, wait for it to complete
  if (isConnecting) {
    // Wait a bit and check if connection completed
    let attempts = 0;
    while (isConnecting && attempts < 10) {
      await new Promise(resolve => setTimeout(resolve, 100));
      attempts++;
      if (isConnected && pool) {
        return; // Connection completed
      }
    }
    if (isConnecting) {
      throw new Error('Connection attempt already in progress');
    }
  }

  // If pool exists and is connected, return early
  if (pool && isConnected) {
    return;
  }

  isConnecting = true;

  try {
    // If pool exists but not connected, clean it up first
    if (pool) {
      logger.warn('Pool exists but not connected, cleaning up...');
      const oldPool = pool;
      pool = undefined; // Clear reference first
      try {
        await oldPool.end().catch(() => {
          // Ignore errors - pool might already be ended
        });
      } catch {
        // Ignore
      }
      isConnected = false;
    }

    // Store pool reference in local variable to prevent race conditions
    let newPool: Pool | undefined;

    try {
      const poolConfig: PoolConfig = config.databaseUrl
        ? { connectionString: config.databaseUrl }
        : {
            host: config.dbHost,
            port: config.dbPort,
            user: config.dbUser,
            password: config.dbPassword,
            database: config.dbName,
          };

      // Create a fresh pool
      newPool = new Pool({
        ...poolConfig,
        max: Number(process.env.DB_POOL_MAX || config.dbPoolSize || 10),
        idleTimeoutMillis: config.dbIdleTimeout ?? 30000,
        connectionTimeoutMillis: 10000,
        keepAlive: true,
        keepAliveInitialDelayMillis: 10000,
      });

      // Set up event handlers before assigning to module variable
      newPool.on('error', error => {
        logger.error('PostgreSQL pool error:', error);
        // Don't clear pool here - just mark as disconnected
        // The pool will handle reconnection automatically
        isConnected = false;
      });

      newPool.on('connect', () => {
        logger.debug('Postgres client connected');
        reconnectAttempts = 0;
      });

      newPool.on('acquire', () => logger.debug('Postgres client acquired from pool'));
      newPool.on('remove', () => logger.debug('Postgres client removed from pool'));

      // Test connection - use local variable
      await newPool.query('SELECT 1');
      
      // Only assign to module variable after successful test
      // Check if we're still connecting (not disconnected)
      if (!isDisconnecting) {
        pool = newPool;
        newPool = undefined; // Clear local reference
        
        // Initialize schema using module pool
        await initializeSchema();
        
        isConnected = true;
        reconnectAttempts = 0;
        logger.info('PostgreSQL connected successfully');
      } else {
        // Disconnect was called during connection, clean up
        throw new Error('Connection interrupted by disconnect');
      }
    } catch (error) {
      logger.error('Failed to connect to PostgreSQL:', error);
      isConnected = false;
      
      // Clean up the new pool if it was created
      if (newPool) {
        try {
          await newPool.end().catch((endError: unknown) => {
            // Ignore "pool already ended" errors
            if (
              endError &&
              typeof endError === 'object' &&
              'message' in endError &&
              String(endError.message).includes('end on pool')
            ) {
              logger.debug('Pool already ended (ignored)');
            }
          });
        } catch (cleanupError) {
          // Ignore cleanup errors
          logger.debug('Pool cleanup error (ignored)');
        }
        newPool = undefined;
      }
      
      throw error;
    }
  } finally {
    isConnecting = false;
  }
};

export const initializeSchema = async (): Promise<void> => {
  // Use module pool directly but check it exists
  if (!pool) {
    throw new Error('Pool not initialized');
  }

  if (isDisconnecting) {
    throw new Error('Cannot initialize schema while disconnecting');
  }

  // Store reference to prevent race conditions
  const currentPool = pool;

  try {
    await currentPool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    logger.info('Database schema initialized');
  } catch (error) {
    logger.error('Failed to initialize schema:', error);
    throw error;
  }
};

export const getPool = (): Pool => {
  if (!pool) {
    throw new Error('Database not connected. Call connect() first.');
  }
  if (isDisconnecting) {
    throw new Error('Database is disconnecting');
  }
  return pool;
};

export const query = async <T extends QueryResultRow = any>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> => {
  let dbPool: Pool;
  
  try {
    dbPool = getPool();
  } catch (error) {
    // Pool not initialized, try to reconnect
    if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS && !isDisconnecting && !isConnecting) {
      reconnectAttempts++;
      logger.warn(`Attempting to reconnect to database (attempt ${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})`);
      try {
        await connect();
        dbPool = getPool();
      } catch (reconnectError) {
        logger.error('Reconnection failed:', reconnectError);
        throw new Error('Database connection unavailable');
      }
    } else {
      logger.error('Max reconnection attempts reached or disconnecting/connecting');
      throw new Error('Database connection unavailable');
    }
  }

  try {
    const result = await dbPool.query(text, params);
    return result as unknown as QueryResult<T>;
  } catch (error) {
    logger.error('Database query error:', { query: text.substring(0, 100), error });
    
    // Check if it's a connection error or pool ended error
    if (error && typeof error === 'object' && 'message' in error) {
      const errorMessage = String(error.message);
      if (
        errorMessage.includes('pool') ||
        errorMessage.includes('ECONNREFUSED') ||
        errorMessage.includes('ETIMEDOUT') ||
        errorMessage.includes('57P01')
      ) {
        isConnected = false;
        // If pool is ended, reset it
        if (errorMessage.includes('pool') && pool) {
          const endedPool = pool;
          pool = undefined;
          try {
            await endedPool.end().catch(() => {
              // Ignore
            });
          } catch {
            // Ignore
          }
        }
        logger.error('Database connection lost');
      }
    }
    throw error;
  }
};

export const getClient = async (): Promise<PoolClient> => {
  const dbPool = getPool();
  try {
    return await dbPool.connect();
  } catch (error) {
    logger.error('Failed to get database client:', error);
    throw error;
  }
};

export const disconnect = async (): Promise<void> => {
  // Prevent multiple disconnect calls
  if (isDisconnecting) {
    return;
  }

  isDisconnecting = true;

  // Get pool reference and clear module variable immediately
  const poolToEnd = pool;
  pool = undefined;

  if (!poolToEnd) {
    isDisconnecting = false;
    return;
  }

  try {
    await poolToEnd.end();
    logger.info('PostgreSQL disconnected');
  } catch (error) {
    // Check if error is "pool already ended"
    if (error && typeof error === 'object' && 'message' in error) {
      const errorMessage = String(error.message);
      if (errorMessage.includes('end on pool') || errorMessage.includes('pool')) {
        logger.debug('Pool already ended (ignored)');
      } else {
        logger.error('Error disconnecting PostgreSQL:', error);
      }
    } else {
      logger.error('Error disconnecting PostgreSQL:', error);
    }
  } finally {
    // Always reset state
    pool = undefined;
    isConnected = false;
    isDisconnecting = false;
  }
};

export const getConnectionStatus = (): boolean => {
  return isConnected && pool !== undefined && !isDisconnecting;
};

export default {
  connect,
  disconnect,
  query,
  getClient,
  getPool,
  getConnectionStatus,
};
