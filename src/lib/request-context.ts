import { NextRequest } from 'next/server';
import { randomUUID } from 'crypto';

// Request context for tracking and logging
export interface RequestContext {
  requestId: string;
  method: string;
  path: string;
  userAgent?: string;
  ip?: string;
  startTime: number;
}

export function createRequestContext(request: NextRequest): RequestContext {
  return {
    requestId: randomUUID(),
    method: request.method,
    path: request.nextUrl.pathname,
    userAgent: request.headers.get('user-agent') || undefined,
    ip: request.ip || request.headers.get('x-forwarded-for') || 'unknown',
    startTime: Date.now()
  };
}

export function getRequestDuration(context: RequestContext): number {
  return Date.now() - context.startTime;
}

