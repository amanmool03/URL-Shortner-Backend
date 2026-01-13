import fs from 'fs';
import path from 'path';
import winston from 'winston';
import config from '../config/env';

const logDir = config.logDir || path.join(process.cwd(), 'logs');

// ensure directory exists (may fail if mounted from host with restrictive perms)
try {
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }
} catch (err) {
  // cannot create log dir — continue and fall back to console only
  // do not throw here
  // eslint-disable-next-line no-console
  console.warn(`Logger: cannot create logDir (${logDir}), falling back to console.`, err);
}

// formats
const jsonFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const metaKeys = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    return `${timestamp} [${level}]: ${message}${metaKeys}`;
  })
);

// try to create a file transport; return undefined on any error
const createFileTransport = (filename: string, level?: string): winston.transport | undefined => {
  const filePath = path.join(logDir, filename);
  try {
    // quick permission check
    const fd = fs.openSync(filePath, 'a');
    fs.closeSync(fd);
    return new winston.transports.File({
      filename: filePath,
      level: level || config.logLevel || 'info',
      format: jsonFormat,
      handleExceptions: false,
      handleRejections: false,
      maxsize: 5 * 1024 * 1024,
    });
  } catch (err) {
    // cannot create/open file — fallback to console; do not throw
    // eslint-disable-next-line no-console
    console.warn(
      `Logger: cannot create/open log file (${filePath}), skipping file transport.`,
      err
    );
    return undefined;
  }
};

// base transports (always include console)
const transports: winston.transport[] = [
  new winston.transports.Console({
    level: config.logLevel || 'info',
    format: config.nodeEnv === 'production' ? jsonFormat : consoleFormat,
  }),
];

// add file transports only if they can be created
if (config.nodeEnv === 'production') {
  const date = new Date().toISOString().slice(0, 10);
  const errorT = createFileTransport(`error-${date}.log`, 'error');
  if (errorT) transports.push(errorT);

  const combinedT = createFileTransport(`combined-${date}.log`, undefined);
  if (combinedT) transports.push(combinedT);
}

// exception/rejection handlers — only add file transports that were successfully created
const exceptionHandlers: winston.transport[] = [];
const rejectionHandlers: winston.transport[] = [];

if (config.nodeEnv === 'production') {
  const date = new Date().toISOString().slice(0, 10);
  const exc = createFileTransport(`exceptions-${date}.log`);
  if (exc) exceptionHandlers.push(exc);
  const rej = createFileTransport(`rejections-${date}.log`);
  if (rej) rejectionHandlers.push(rej);
}

const logger = winston.createLogger({
  level: config.logLevel || 'info',
  format: jsonFormat,
  defaultMeta: { service: 'production-nodejs-app' },
  transports,
  exceptionHandlers: exceptionHandlers.length ? exceptionHandlers : undefined,
  rejectionHandlers: rejectionHandlers.length ? rejectionHandlers : undefined,
  exitOnError: false, // avoid Winston calling process.exit
});

// ensure unhandled rejections and uncaught exceptions are still logged to console if files not available
process.on('unhandledRejection', reason => {
  logger.error('Unhandled Rejection', { reason });
});
process.on('uncaughtException', err => {
  logger.error('Uncaught Exception', { message: err?.message, stack: (err as Error)?.stack });
});

export default logger;
