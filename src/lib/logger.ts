// Centralized logging utility
interface LogLevel {
    ERROR: 'error';
    WARN: 'warn';
    INFO: 'info';
    DEBUG: 'debug';
  }
  
  const LOG_LEVELS: LogLevel = {
    ERROR: 'error',
    WARN: 'warn',
    INFO: 'info',
    DEBUG: 'debug'
  };
  
  interface LogEntry {
    level: string;
    message: string;
    timestamp: string;
    context?: Record<string, any>;
    stack?: string;
  }
  
  class Logger {
    private isProduction = process.env.NODE_ENV === 'production';
    private logLevel = process.env.LOG_LEVEL || (this.isProduction ? 'info' : 'debug');
  
    private shouldLog(level: string): boolean {
      const levels = ['error', 'warn', 'info', 'debug'];
      const currentLevelIndex = levels.indexOf(this.logLevel);
      const messageLevelIndex = levels.indexOf(level);
      return messageLevelIndex <= currentLevelIndex;
    }
  
    private formatLogEntry(level: string, message: string, context?: Record<string, any>): LogEntry {
      return {
        level,
        message,
        timestamp: new Date().toISOString(),
        ...(context && { context })
      };
    }
  
    private writeLog(logEntry: LogEntry): void {
      if (!this.shouldLog(logEntry.level)) return;
  
      if (this.isProduction) {
        // In production, use structured JSON logging
        console.log(JSON.stringify(logEntry));
      } else {
        // In development, use readable format
        const contextStr = logEntry.context ? ` | Context: ${JSON.stringify(logEntry.context, null, 2)}` : '';
        const stackStr = logEntry.stack ? `\nStack: ${logEntry.stack}` : '';
        console.log(`[${logEntry.timestamp}] ${logEntry.level.toUpperCase()}: ${logEntry.message}${contextStr}${stackStr}`);
      }
    }
  
    error(message: string, context?: Record<string, any>): void {
      const logEntry = this.formatLogEntry(LOG_LEVELS.ERROR, message, context);
      if (context?.stack) {
        logEntry.stack = context.stack;
      }
      this.writeLog(logEntry);
    }
  
    warn(message: string, context?: Record<string, any>): void {
      const logEntry = this.formatLogEntry(LOG_LEVELS.WARN, message, context);
      this.writeLog(logEntry);
    }
  
    info(message: string, context?: Record<string, any>): void {
      const logEntry = this.formatLogEntry(LOG_LEVELS.INFO, message, context);
      this.writeLog(logEntry);
    }
  
    debug(message: string, context?: Record<string, any>): void {
      const logEntry = this.formatLogEntry(LOG_LEVELS.DEBUG, message, context);
      this.writeLog(logEntry);
    }
  
    // API request logging
    apiRequest(method: string, path: string, context?: Record<string, any>): void {
      this.info(`API ${method} ${path}`, {
        type: 'api_request',
        method,
        path,
        ...context
      });
    }
  
    // API response logging
    apiResponse(method: string, path: string, statusCode: number, duration?: number): void {
      const level = statusCode >= 400 ? LOG_LEVELS.ERROR : LOG_LEVELS.INFO;
      this.info(`API ${method} ${path} - ${statusCode}`, {
        type: 'api_response',
        method,
        path,
        statusCode,
        ...(duration && { duration: `${duration}ms` })
      });
    }
  
    // Database operation logging
    dbOperation(operation: string, table?: string, context?: Record<string, any>): void {
      this.debug(`Database ${operation}${table ? ` on ${table}` : ''}`, {
        type: 'db_operation',
        operation,
        table,
        ...context
      });
    }
  }
  
  export const logger = new Logger();