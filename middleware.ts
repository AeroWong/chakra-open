import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { rateLimiter, getClientIdentifier, getRateLimitConfig } from 'src/lib/rate-limit';
import { logger } from 'src/lib/logger';
import { createRequestContext } from 'src/lib/request-context';

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const context = createRequestContext(request);
  
  logger.debug('Rate limiting middleware called', {
    requestId: context.requestId,
    path: pathname,
    method: request.method,
    ip: context.ip
  });
  
  // Skip rate limiting for static files and non-API routes
  if (!pathname.startsWith('/api/')) {
    return NextResponse.next();
  }
  
  // Get client identifier (IP address)
  const clientId = getClientIdentifier(request);
  
  // Get rate limit configuration for this endpoint
  const config = getRateLimitConfig(pathname);
  
  // Check rate limit
  const result = rateLimiter.checkLimit(
    clientId,
    config.windowMs,
    config.maxRequests
  );
  
  // Create response with proper error handling
  const response = result.allowed 
    ? NextResponse.next()
    : NextResponse.json(
        {
          error: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests. Please try again later.',
          timestamp: new Date().toISOString(),
          requestId: context.requestId,
          retryAfter: Math.ceil((result.resetTime - Date.now()) / 1000)
        },
        { 
          status: 429,
          headers: {
            'X-Content-Type-Options': 'nosniff',
            'X-Frame-Options': 'DENY',
            'X-XSS-Protection': '1; mode=block',
            'Retry-After': Math.ceil((result.resetTime - Date.now()) / 1000).toString()
          }
        }
      );
  
  // Add rate limit headers to response
  response.headers.set('X-RateLimit-Limit', config.maxRequests.toString());
  response.headers.set('X-RateLimit-Remaining', result.remaining.toString());
  response.headers.set('X-RateLimit-Reset', new Date(result.resetTime).toISOString());
  response.headers.set('X-RateLimit-Window', config.windowMs.toString());
  response.headers.set('X-Request-ID', context.requestId);
  
  // Log rate limiting info
  if (result.allowed) {
    logger.debug('Rate limit check passed', {
      requestId: context.requestId,
      clientId,
      remaining: result.remaining,
      limit: config.maxRequests,
      path: pathname
    });
  } else {
    logger.warn('Rate limit exceeded', {
      requestId: context.requestId,
      clientId,
      path: pathname,
      limit: config.maxRequests,
      resetTime: new Date(result.resetTime).toISOString()
    });
  }
  
  return response;
}

// Configure which paths the middleware should run on
export const config = {
  matcher: [
    '/api/:path*',  // All API routes
  ]
};
