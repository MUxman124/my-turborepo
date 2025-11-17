import winston from "winston";
import { format } from "winston";
import fs from "fs";
import path from "path";

const { combine, timestamp, printf, colorize, errors } = format;

interface LogLevels {
  error: number;
  warn: number;
  info: number;
  http: number;
  verbose: number;
  debug: number;
}

interface LogColors {
  error: string;
  warn: string;
  info: string;
  http: string;
  verbose: string;
  debug: string;
}

interface LogMeta {
  error?: {
    request?: any;
    response?: any;
    config?: {
      url?: string;
      method?: string;
    };
    [key: string]: any;
  };
  [key: string]: any;
}

interface CustomLogger {
  error: (message: string, meta?: LogMeta) => void;
  warn: (message: string, meta?: LogMeta) => void;
  info: (message: string, meta?: LogMeta) => void;
  http: (message: string, meta?: LogMeta) => void;
  verbose: (message: string, meta?: LogMeta) => void;
  debug: (message: string, meta?: LogMeta) => void;
}

const levels: LogLevels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  verbose: 4,
  debug: 5,
};

const colors: LogColors = {
  error: "red",
  warn: "yellow",
  info: "green",
  http: "magenta",
  verbose: "cyan",
  debug: "blue",
};

winston.addColors(colors);

const logDir = path.join(process.cwd(), "logs");

const fileFormat = combine(
  timestamp({ format: "DD-MMM-YYYY HH:mm:ss:ms" }),
  printf(({ level, message, timestamp, stack }) => {
    if (stack) {
      return `${timestamp} [${level}]: ${message}\n${stack}`;
    }
    return `${timestamp} [${level}]: ${message}`;
  }),
);

const consoleFormat = combine(
  colorize({ all: true }),
  timestamp({ format: "DD-MMM-YYYY HH:mm:ss:ms" }),
  printf(({ level, message, timestamp, stack }) => {
    if (stack) {
      return `${timestamp} [${level}]: ${message}\n${stack}`;
    }
    return `${timestamp} [${level}]: ${message}`;
  }),
);

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  levels,
  format: fileFormat,
  transports: [
    new winston.transports.Console({
      format: consoleFormat,
    }),

    new winston.transports.File({
      filename: path.join(logDir, "combined.log"),
      level: "info",
      format: fileFormat,
    }),

    new winston.transports.File({
      filename: path.join(logDir, "error.log"),
      level: "error",
      format: fileFormat,
    }),
  ],
  exceptionHandlers: [
    new winston.transports.File({
      filename: path.join(logDir, "exceptions.log"),
    }),
  ],
  rejectionHandlers: [
    new winston.transports.File({
      filename: path.join(logDir, "rejections.log"),
    }),
  ],
});

const customLogger: CustomLogger = {
  error: (message: string, meta?: LogMeta) => {
    if (meta && meta.error) {
      const sanitizedError = { ...meta.error };
      delete sanitizedError.request;
      delete sanitizedError.response;

      if (sanitizedError.config) {
        sanitizedError.config = {
          url: sanitizedError.config?.url,
          method: sanitizedError.config?.method,
        };
      }

      logger.error(message, { ...meta, error: sanitizedError });
    } else {
      logger.error(message, meta);
    }
  },
  warn: (message: string, meta?: LogMeta) => {
    logger.warn(message, meta);
  },
  info: (message: string, meta?: LogMeta) => {
    logger.info(message, meta);
  },
  http: (message: string, meta?: LogMeta) => {
    logger.http(message, meta);
  },
  verbose: (message: string, meta?: LogMeta) => {
    logger.verbose(message, meta);
  },
  debug: (message: string, meta?: LogMeta) => {
    logger.debug(message, meta);
  },
};

if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir);
}

export default customLogger;
