import dotenv from 'dotenv';

dotenv.config();

interface EnvConfig {
  nodeEnv: string;
  port: number;
  apiVersion: string;
  mongodbUri: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  jwtRefreshSecret: string;
  jwtRefreshExpiresIn: string;
  bcryptRounds: number;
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
  mongodbUri: getEnvVar('MONGODB_URI', 'mongodb://localhost:27017/production-app'),
  jwtSecret: getEnvVar('JWT_SECRET', 'change-this-secret-key-in-production'),
  jwtExpiresIn: getEnvVar('JWT_EXPIRES_IN', '7d'),
  jwtRefreshSecret: getEnvVar('JWT_REFRESH_SECRET', 'change-this-refresh-secret-key-in-production'),
  jwtRefreshExpiresIn: getEnvVar('JWT_REFRESH_EXPIRES_IN', '30d'),
  bcryptRounds: parseInt(getEnvVar('BCRYPT_ROUNDS', '12'), 10),
  rateLimitWindowMs: parseInt(getEnvVar('RATE_LIMIT_WINDOW_MS', '900000'), 10),
  rateLimitMaxRequests: parseInt(getEnvVar('RATE_LIMIT_MAX_REQUESTS', '100'), 10),
  corsOrigin: getEnvVar('CORS_ORIGIN', 'http://localhost:3000'),
  logLevel: getEnvVar('LOG_LEVEL', 'info'),
  logDir: getEnvVar('LOG_DIR', './logs'),
  healthCheckEnabled: getEnvVar('HEALTH_CHECK_ENABLED', 'true') === 'true',
};

export default config;


