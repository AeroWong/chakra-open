# Error Handling System

This document describes the comprehensive error handling system implemented in the application.

## Overview

The error handling system provides:
- **Centralized error processing** with consistent response formats
- **Production-safe error messages** that don't expose internal details
- **Detailed server-side logging** for debugging and monitoring
- **Proper HTTP status codes** for different error types
- **Request tracking** with unique request IDs

## Components

### 1. Error Handler (`src/lib/error-handler.ts`)

The main error handling utility that provides:
- `AppError` class for structured error objects
- `handleApiError()` function for processing errors in API routes
- Helper functions for common error types
- Production vs development error message handling

### 2. Logger (`src/lib/logger.ts`)

Centralized logging utility that:
- Provides structured logging in production (JSON format)
- Provides readable logging in development
- Supports different log levels (error, warn, info, debug)
- Includes specialized logging for API requests and database operations

### 3. Request Context (`src/lib/request-context.ts`)

Request tracking utility that:
- Generates unique request IDs for tracing
- Tracks request timing and metadata
- Provides context for error logging

## Error Types

The system defines these error types with appropriate status codes:

- `VALIDATION_ERROR` (400) - Invalid request parameters
- `NOT_FOUND` (404) - Resource not found
- `UNAUTHORIZED` (401) - Authentication required
- `FORBIDDEN` (403) - Access denied
- `RATE_LIMIT_EXCEEDED` (429) - Too many requests
- `DATABASE_ERROR` (503) - Database operation failed
- `EXTERNAL_API_ERROR` (502) - External service unavailable
- `INTERNAL_SERVER_ERROR` (500) - Unexpected server error

## Usage in API Routes

### Basic Usage

```typescript
import { handleApiError, createValidationError, asyncHandler } from '@/lib/error-handler';
import { createRequestContext } from '@/lib/request-context';
import { logger } from '@/lib/logger';

export const GET = asyncHandler(async (request: NextRequest) => {
  const context = createRequestContext(request);
  
  try {
    logger.apiRequest(context.method, context.path, { requestId: context.requestId });
    
    // Your API logic here
    const result = await someOperation();
    
    logger.apiResponse(context.method, context.path, 200);
    return NextResponse.json(result);
    
  } catch (error) {
    return handleApiError(error, context.requestId);
  }
});
```

### Validation Errors

```typescript
// Validate parameters
if (isNaN(page) || page < 1) {
  throw createValidationError('Page must be a positive integer', 'page');
}
```

### Not Found Errors

```typescript
const user = await getUserById(id);
if (!user) {
  throw createNotFoundError('User', id);
}
```

## Error Response Format

All API errors return a consistent format:

```json
{
  "error": "VALIDATION_ERROR",
  "message": "Invalid request parameters",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "requestId": "123e4567-e89b-12d3-a456-426614174000"
}
```

## Production vs Development

### Development Mode
- Shows detailed error messages
- Includes stack traces in logs
- Provides verbose debugging information

### Production Mode
- Shows generic, safe error messages
- Logs detailed information server-side only
- Never exposes internal implementation details

## Security Features

- **No sensitive data exposure** - Production errors use generic messages
- **Security headers** - All error responses include security headers
- **Request tracking** - Unique request IDs for audit trails
- **Rate limiting integration** - Proper error handling for rate limits

## Logging

The system provides comprehensive logging:

### API Request Logging