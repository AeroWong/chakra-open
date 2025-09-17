import { NextResponse } from 'next/server';
import { logger } from '../lib/logger';
import type { BookWithRecommendationCount } from '../queries/books';

// Error types for classification
export enum ErrorType {
  VALIDATION = 'VALIDATION_ERROR',
  NOT_FOUND = 'NOT_FOUND',
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  RATE_LIMIT = 'RATE_LIMIT_EXCEEDED',
  DATABASE = 'DATABASE_ERROR',
  EXTERNAL_API = 'EXTERNAL_API_ERROR',
  INTERNAL = 'INTERNAL_SERVER_ERROR'
}

export interface CategoryInfo {
  id: number;
  name: string;
  slug: string;
  icon_url: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface CategoryBooksResponse {
  books: BookWithRecommendationCount[];
  category: CategoryInfo;
  pagination: {
    totalCount: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}
// Custom error class with additional context
export class AppError extends Error {
  public readonly type: ErrorType;
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly context?: Record<string, any>;

  constructor(
    message: string,
    type: ErrorType = ErrorType.INTERNAL,
    statusCode: number = 500,
    isOperational: boolean = true,
    context?: Record<string, any>
  ) {
    super(message);
    this.type = type;
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.context = context;

    // Maintain proper stack trace
    Error.captureStackTrace(this, this.constructor);
  }
}

// Production-safe error messages
const PRODUCTION_ERROR_MESSAGES: Record<ErrorType, string> = {
  [ErrorType.VALIDATION]: 'Invalid request parameters',
  [ErrorType.NOT_FOUND]: 'Resource not found',
  [ErrorType.UNAUTHORIZED]: 'Authentication required',
  [ErrorType.FORBIDDEN]: 'Access denied',
  [ErrorType.RATE_LIMIT]: 'Too many requests',
  [ErrorType.DATABASE]: 'Service temporarily unavailable',
  [ErrorType.EXTERNAL_API]: 'External service unavailable',
  [ErrorType.INTERNAL]: 'Internal server error'
};

// Status code mapping
const ERROR_STATUS_CODES: Record<ErrorType, number> = {
  [ErrorType.VALIDATION]: 400,
  [ErrorType.NOT_FOUND]: 404,
  [ErrorType.UNAUTHORIZED]: 401,
  [ErrorType.FORBIDDEN]: 403,
  [ErrorType.RATE_LIMIT]: 429,
  [ErrorType.DATABASE]: 503,
  [ErrorType.EXTERNAL_API]: 502,
  [ErrorType.INTERNAL]: 500
};

// Error response interface
interface ErrorResponse {
  error: string;
  message: string;
  timestamp: string;
  requestId?: string;
}

// Main error handler function
export function handleApiError(
  error: unknown,
  requestId?: string,
  additionalContext?: Record<string, any>
): NextResponse<ErrorResponse> {
  const isProduction = process.env.NODE_ENV === 'production';
  
  let appError: AppError;
  
  // Convert unknown errors to AppError
  if (error instanceof AppError) {
    appError = error;
  } else if (error instanceof Error) {
    // Handle known error types
    if (error.message.includes('not found') || error.message.includes('404')) {
      appError = new AppError(error.message, ErrorType.NOT_FOUND, 404);
    } else if (error.message.includes('validation') || error.message.includes('invalid')) {
      appError = new AppError(error.message, ErrorType.VALIDATION, 400);
    } else if (error.message.includes('unauthorized') || error.message.includes('401')) {
      appError = new AppError(error.message, ErrorType.UNAUTHORIZED, 401);
    } else if (error.message.includes('forbidden') || error.message.includes('403')) {
      appError = new AppError(error.message, ErrorType.FORBIDDEN, 403);
    } else if (error.message.includes('database') || error.message.includes('connection')) {
      appError = new AppError(error.message, ErrorType.DATABASE, 503);
    } else {
      appError = new AppError(error.message, ErrorType.INTERNAL, 500);
    }
  } else {
    appError = new AppError('An unexpected error occurred', ErrorType.INTERNAL, 500);
  }

  // Log detailed error information server-side
  logger.error('API Error occurred', {
    type: appError.type,
    message: appError.message,
    statusCode: appError.statusCode,
    stack: appError.stack,
    context: appError.context,
    additionalContext,
    requestId,
    timestamp: new Date().toISOString(),
    isOperational: appError.isOperational
  });

  // Prepare client response
  const clientMessage = isProduction 
    ? PRODUCTION_ERROR_MESSAGES[appError.type] 
    : appError.message;

  const errorResponse: ErrorResponse = {
    error: appError.type,
    message: clientMessage,
    timestamp: new Date().toISOString(),
    ...(requestId && { requestId })
  };

  // Add security headers
  const response = NextResponse.json(errorResponse, { 
    status: appError.statusCode,
    headers: {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block'
    }
  });

  return response;
}

// Validation error helper
export function createValidationError(message: string, field?: string): AppError {
  return new AppError(
    message,
    ErrorType.VALIDATION,
    400,
    true,
    field ? { field } : undefined
  );
}

// Not found error helper
export function createNotFoundError(resource: string, identifier?: string): AppError {
  const message = identifier 
    ? `${resource} with identifier '${identifier}' not found`
    : `${resource} not found`;
  
  return new AppError(message, ErrorType.NOT_FOUND, 404);
}

// Database error helper
export function createDatabaseError(operation: string, details?: string): AppError {
  const message = details 
    ? `Database ${operation} failed: ${details}`
    : `Database ${operation} failed`;
  
  return new AppError(message, ErrorType.DATABASE, 503);
}

// Async error wrapper for API routes
export function asyncHandler<T extends any[], R>(
  fn: (...args: T) => Promise<R>
) {
  return async (...args: T): Promise<R> => {
    try {
      return await fn(...args);
    } catch (error) {
      throw error; // Re-throw to be handled by the route's error handler
    }
  };
}

// ============================================================================
// DATA TYPES - Re-exported from queries for centralized type access
// ============================================================================

// Book-related types
export type { 
  BookWithDetails, 
  BookRecommendation, 
  BookRecommendationsResponse,
  BooksListResponse,
  BookWithRecommendationCount
} from '../queries/books';

// People-related types
export type { 
  PeopleQueryParams,
  PeopleResponse,
  PersonRecommendationsParams,
  PersonRecommendationsResponse
} from '../queries/people';
