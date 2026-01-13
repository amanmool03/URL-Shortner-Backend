import dotenv from 'dotenv';

dotenv.config();

interface EnvConfig {
  nodeEnv: string;
  port: number;
  apiVersion: string;
  databaseUrl?: string;
  dbHost: string;
  dbPort: number;
  dbUser: string;
  dbPassword: string;
  dbName: string;
  dbPoolSize: number;
  dbIdleTimeout: number;
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
  corsOrigin: string;
  logLevel: string;
  logDir: string;
  healthCheckEnabled: boolean;
}

const getEnvVar = (key: string, defaultValue?: string): string => {
  const value = process.env[key];
  if (!value && !defaultValue) {
    throw new Error(`Environment variable ${key} is not set`);
  }
  return value || defaultValue || '';
};

const config: EnvConfig = {
  nodeEnv: getEnvVar('NODE_ENV', 'development'),
  port: parseInt(getEnvVar('PORT', '3000'), 10),
  apiVersion: getEnvVar('API_VERSION', 'v1'),
  databaseUrl: process.env.DATABASE_URL,
  dbHost: getEnvVar('PGHOST', 'localhost'),
  dbPort: parseInt(getEnvVar('PGPORT', '5432'), 10),
  dbUser: getEnvVar('PGUSER', 'app_user'),
  dbPassword: getEnvVar('PGPASSWORD', 'app_password'),
  dbName: getEnvVar('PGDATABASE', 'app_db'),
  dbPoolSize: parseInt(getEnvVar('PG_POOL_MAX', '10'), 10),
  dbIdleTimeout: parseInt(getEnvVar('PG_IDLE_TIMEOUT_MS', '10000'), 10),
  rateLimitWindowMs: parseInt(getEnvVar('RATE_LIMIT_WINDOW_MS', '900000'), 10),
  rateLimitMaxRequests: parseInt(getEnvVar('RATE_LIMIT_MAX_REQUESTS', '200'), 10),
  corsOrigin: getEnvVar('CORS_ORIGIN', 'http://localhost:3000'),
  logLevel: getEnvVar('LOG_LEVEL', 'info'),
  logDir: getEnvVar('LOG_DIR', './logs'),
  healthCheckEnabled: getEnvVar('HEALTH_CHECK_ENABLED', 'true') === 'true',
};

export default config;
