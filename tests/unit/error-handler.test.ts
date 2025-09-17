import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextResponse } from 'next/server';
import {
  AppError,
  ErrorType,
  handleApiError,
  createValidationError,
  createNotFoundError,
  createDatabaseError,
  asyncHandler
} from '@/lib/error-handler';

// Mock logger
vi.mock('@/lib/logger', () => ({
  logger: {
    error: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn()
  }
}));

describe('Error Handler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Set NODE_ENV to test for consistent behavior
    vi.stubEnv('NODE_ENV', 'test');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  describe('AppError Class', () => {
    it('should create AppError with default values', () => {
      const error = new AppError('Test error');

      expect(error.message).toBe('Test error');
      expect(error.type).toBe(ErrorType.INTERNAL);
      expect(error.statusCode).toBe(500);
      expect(error.isOperational).toBe(true);
      expect(error.context).toBeUndefined();
      expect(error instanceof Error).toBe(true);
    });

    it('should create AppError with custom values', () => {
      const context = { field: 'email', value: 'invalid' };
      const error = new AppError(
        'Validation failed',
        ErrorType.VALIDATION,
        400,
        true,
        context
      );

      expect(error.message).toBe('Validation failed');
      expect(error.type).toBe(ErrorType.VALIDATION);
      expect(error.statusCode).toBe(400);
      expect(error.isOperational).toBe(true);
      expect(error.context).toEqual(context);
    });
  });

  describe('Error Helper Functions', () => {
    describe('createValidationError', () => {
      it('should create validation error without field', () => {
        const error = createValidationError('Invalid input');

        expect(error.message).toBe('Invalid input');
        expect(error.type).toBe(ErrorType.VALIDATION);
        expect(error.statusCode).toBe(400);
        expect(error.isOperational).toBe(true);
        expect(error.context).toBeUndefined();
      });

      it('should create validation error with field', () => {
        const error = createValidationError('Email is required', 'email');

        expect(error.message).toBe('Email is required');
        expect(error.type).toBe(ErrorType.VALIDATION);
        expect(error.statusCode).toBe(400);
        expect(error.context).toEqual({ field: 'email' });
      });
    });

    describe('createNotFoundError', () => {
      it('should create not found error without identifier', () => {
        const error = createNotFoundError('User');

        expect(error.message).toBe('User not found');
        expect(error.type).toBe(ErrorType.NOT_FOUND);
        expect(error.statusCode).toBe(404);
      });

      it('should create not found error with identifier', () => {
        const error = createNotFoundError('User', '123');

        expect(error.message).toBe("User with identifier '123' not found");
        expect(error.type).toBe(ErrorType.NOT_FOUND);
        expect(error.statusCode).toBe(404);
      });
    });

    describe('createDatabaseError', () => {
      it('should create database error without details', () => {
        const error = createDatabaseError('connection');

        expect(error.message).toBe('Database connection failed');
        expect(error.type).toBe(ErrorType.DATABASE);
        expect(error.statusCode).toBe(503);
      });

      it('should create database error with details', () => {
        const error = createDatabaseError('query', 'Connection timeout');

        expect(error.message).toBe('Database query failed: Connection timeout');
        expect(error.type).toBe(ErrorType.DATABASE);
        expect(error.statusCode).toBe(503);
      });
    });
  });

  describe('Error Type Classifications', () => {
    it('should correctly classify all error types', () => {
      const errorTypes = [
        ErrorType.VALIDATION,
        ErrorType.NOT_FOUND,
        ErrorType.UNAUTHORIZED,
        ErrorType.FORBIDDEN,
        ErrorType.RATE_LIMIT,
        ErrorType.DATABASE,
        ErrorType.EXTERNAL_API,
        ErrorType.INTERNAL
      ];

      errorTypes.forEach(type => {
        const error = new AppError('Test message', type);
        expect(error.type).toBe(type);
      });
    });
  });
});
