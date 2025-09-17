import { NextRequest, NextResponse } from 'next/server';
import { createRequestContext, getRequestDuration } from '@/lib/request-context';
import { createValidationError, handleApiError } from '@/lib/error-handler';
import { logger } from '@/lib/logger';

// Common query parameter interfaces
export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface ApiContext {
  request: NextRequest;
  context: ReturnType<typeof createRequestContext>;
}

export interface ApiRouteParams {
  [key: string]: string;
}

// Parse and validate pagination parameters
export function parsePaginationParams(searchParams: URLSearchParams): PaginationParams {
  const pageParam = searchParams.get('page') || '1';
  const pageSizeParam = searchParams.get('pageSize') || '20';
  
  const page = parseInt(pageParam);
  const pageSize = parseInt(pageSizeParam);
  
  if (isNaN(page) || page < 1) {
    throw createValidationError('Page must be a positive integer', 'page');
  }
  
  if (isNaN(pageSize) || pageSize < 1 || pageSize > 100) {
    throw createValidationError('Page size must be between 1 and 100', 'pageSize');
  }
  
  return { page, pageSize };
}

// Validate sort parameter
export function validateSortParam(
  sortBy: string | null, 
  validOptions: string[], 
  defaultValue: string
): string {
  const sort = sortBy || defaultValue;
  if (!validOptions.includes(sort)) {
    throw createValidationError(
      `Invalid sort option. Must be one of: ${validOptions.join(', ')}`, 
      'sortBy'
    );
  }
  return sort;
}

// Validate required slug parameter
export function validateSlugParam(slug: string | undefined, paramName = 'slug'): string {
  if (!slug || slug.trim() === '') {
    throw createValidationError(`${paramName} parameter is required`, paramName);
  }
  return slug.trim();
}

// Create API context and log initial request
export function createApiContext(request: NextRequest, additionalLogData?: Record<string, any>): ApiContext {
  const context = createRequestContext(request);
  logger.apiRequest(context.method, context.path, { 
    requestId: context.requestId,
    ...additionalLogData 
  });
  return { request, context };
}

// Log database operation
export function logDbOperation(
  operation: string, 
  table: string, 
  context: ReturnType<typeof createRequestContext>,
  filters?: Record<string, any>
) {
  logger.dbOperation(operation, table, {
    requestId: context.requestId,
    filters
  });
}

// Log successful API response and return JSON
export function createSuccessResponse<T>(
  data: T, 
  context: ReturnType<typeof createRequestContext>
): NextResponse {
  const duration = getRequestDuration(context);
  logger.apiResponse(context.method, context.path, 200, duration);
  return NextResponse.json(data);
}

// Handle API errors with consistent logging
export function handleApiErrorResponse(
  error: unknown,
  context: ReturnType<typeof createRequestContext>,
  additionalErrorData?: Record<string, any>
): NextResponse {
  const duration = getRequestDuration(context);
  const statusCode = error instanceof Error && error.message.includes('not found') ? 404 : 500;
  logger.apiResponse(context.method, context.path, statusCode, duration);
  
  return handleApiError(error, context.requestId, {
    path: context.path,
    method: context.method,
    userAgent: context.userAgent,
    ip: context.ip,
    ...additionalErrorData
  });
}

// Utility for parsing optional search parameters
export function parseOptionalParams(
  searchParams: URLSearchParams,
  paramNames: string[]
): Record<string, string | undefined> {
  const result: Record<string, string | undefined> = {};
  
  paramNames.forEach(paramName => {
    const value = searchParams.get(paramName);
    result[paramName] = value || undefined;
  });
  
  return result;
}

// Generic API handler wrapper for paginated single resource endpoints (e.g., book recommendations)
export function withPaginatedResourceApiHandler<TResult>(
  handler: (
    context: ApiContext,
    params: ApiRouteParams,
    pagination: PaginationParams,
    searchParams: URLSearchParams
  ) => Promise<TResult>,
  tableName: string,
  resourceName: string = 'Resource'
) {
  return async (
    request: NextRequest, 
    { params }: { params: ApiRouteParams }
  ) => {
    const apiContext = createApiContext(request, { 
      slug: params.slug,
      id: params.id 
    });
    
    try {
      // Validate required parameters
      if (params.slug !== undefined) {
        validateSlugParam(params.slug);
      }
      if (params.id !== undefined) {
        validateSlugParam(params.id, 'id');
      }
      
      const { searchParams } = new URL(request.url);
      const pagination = parsePaginationParams(searchParams);
      
      // Log database operation
      logDbOperation('SELECT', tableName, apiContext.context, { ...params, ...pagination });
      
      const result = await handler(apiContext, params, pagination, searchParams);
      
      if (!result) {
        const identifier = params.slug || params.id || 'unknown';
        throw new Error(`${resourceName} not found: ${identifier}`);
      }
      
      return createSuccessResponse(result, apiContext.context);
      
    } catch (error) {
      return handleApiErrorResponse(error, apiContext.context, params);
    }
  };
}

// Generic API handler wrapper for simple GET endpoints (no parameters)
export function withSimpleApiHandler<TResult>(
  handler: (context: ApiContext) => Promise<TResult>,
  tableName: string,
  transform?: (data: TResult) => any
) {
  return async (request: NextRequest) => {
    const apiContext = createApiContext(request);
    
    try {
      // Log database operation
      logDbOperation('SELECT', tableName, apiContext.context);
      
      const result = await handler(apiContext);
      const responseData = transform ? transform(result) : result;
      
      return createSuccessResponse(responseData, apiContext.context);
      
    } catch (error) {
      return handleApiErrorResponse(error, apiContext.context);
    }
  };
}

// Generic API handler wrapper for collection endpoints (with pagination)
export function withPaginatedApiHandler<TResult>(
  handler: (
    context: ApiContext, 
    pagination: PaginationParams,
    searchParams: URLSearchParams
  ) => Promise<TResult>,
  tableName: string
) {
  return async (request: NextRequest) => {
    const apiContext = createApiContext(request);
    
    try {
      const { searchParams } = new URL(request.url);
      const pagination = parsePaginationParams(searchParams);
      
      // Log database operation with pagination info
      logDbOperation('SELECT', tableName, apiContext.context, pagination);
      
      const result = await handler(apiContext, pagination, searchParams);
      return createSuccessResponse(result, apiContext.context);
      
    } catch (error) {
      return handleApiErrorResponse(error, apiContext.context);
    }
  };
}

// Generic API handler wrapper for single resource endpoints (by slug/id)
export function withSingleResourceApiHandler<TResult>(
  handler: (
    context: ApiContext,
    params: ApiRouteParams
  ) => Promise<TResult>,
  tableName: string,
  resourceName: string = 'Resource'
) {
  return async (
    request: NextRequest, 
    { params }: { params: ApiRouteParams }
  ) => {
    const apiContext = createApiContext(request, { 
      slug: params.slug,
      id: params.id 
    });
    
    try {
      // Validate required parameters - throw early if invalid
      if (params.slug !== undefined) {
        validateSlugParam(params.slug);
      }
      if (params.id !== undefined) {
        validateSlugParam(params.id, 'id');
      }
      
      // Log database operation
      logDbOperation('SELECT', tableName, apiContext.context, params);
      
      const result = await handler(apiContext, params);
      
      if (!result) {
        const identifier = params.slug || params.id || 'unknown';
        throw new Error(`${resourceName} not found: ${identifier}`);
      }
      
      return createSuccessResponse(result, apiContext.context);
      
    } catch (error) {
      return handleApiErrorResponse(error, apiContext.context, params);
    }
  };
}
