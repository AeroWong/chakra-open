// Rate limiting utility with sliding window algorithm
interface RateLimitEntry {
  count: number;
  resetTime: number;
  requests: number[];
}

class RateLimiter {
  private cache = new Map<string, RateLimitEntry>();
  
  // Clean up expired entries every 5 minutes
  private cleanupInterval: NodeJS.Timeout;
  
  constructor() {
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 5 * 60 * 1000); // 5 minutes
  }
  
  private cleanup() {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (entry.resetTime < now) {
        this.cache.delete(key);
      }
    }
  }
  
  // Sliding window rate limiting
  checkLimit(
    identifier: string, 
    windowMs: number, 
    maxRequests: number
  ): { allowed: boolean; remaining: number; resetTime: number } {
    const now = Date.now();
    const windowStart = now - windowMs;
    
    let entry = this.cache.get(identifier);
    
    if (!entry) {
      entry = {
        count: 0,
        resetTime: now + windowMs,
        requests: []
      };
    }
    
    // Remove requests outside the window
    entry.requests = entry.requests.filter(timestamp => timestamp > windowStart);
    
    // Check if limit exceeded
    if (entry.requests.length >= maxRequests) {
      this.cache.set(identifier, entry);
      return {
        allowed: false,
        remaining: 0,
        resetTime: entry.requests[0] + windowMs
      };
    }
    
    // Add current request
    entry.requests.push(now);
    entry.resetTime = now + windowMs;
    this.cache.set(identifier, entry);
    
    return {
      allowed: true,
      remaining: maxRequests - entry.requests.length,
      resetTime: entry.resetTime
    };
  }
  
  // Get current status without incrementing
  getStatus(identifier: string, windowMs: number, maxRequests: number) {
    const now = Date.now();
    const windowStart = now - windowMs;
    
    const entry = this.cache.get(identifier);
    if (!entry) {
      return {
        remaining: maxRequests,
        resetTime: now + windowMs
      };
    }
    
    const validRequests = entry.requests.filter(timestamp => timestamp > windowStart);
    return {
      remaining: Math.max(0, maxRequests - validRequests.length),
      resetTime: entry.resetTime
    };
  }
}

// Singleton instance
export const rateLimiter = new RateLimiter();

// Rate limit configurations for different endpoints
export const RATE_LIMITS = {
  // General API endpoints
  general: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100,         // 100 requests per 15 minutes
  },
  
  // Search endpoints (more restrictive)
  search: {
    windowMs: 60 * 1000,      // 1 minute
    maxRequests: 30,          // 30 requests per minute
  },
  
  // Book detail endpoints
  books: {
    windowMs: 60 * 1000,      // 1 minute
    maxRequests: 60,          // 60 requests per minute
  },
  
  // Admin endpoints (very restrictive)
  admin: {
    windowMs: 60 * 1000,      // 1 minute
    maxRequests: 10,          // 10 requests per minute
  }
};

// Helper function to get client identifier
export function getClientIdentifier(request: Request): string {
  // Try to get real IP from headers (for production with proxies)
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  
  // Use forwarded IP if available, otherwise fall back to connection IP
  const ip = forwarded?.split(',')[0] || realIp || 'unknown';
  
  return `ip:${ip}`;
}

// Helper function to determine rate limit config based on endpoint
export function getRateLimitConfig(pathname: string) {
  if (pathname.startsWith('/api/search')) {
    return RATE_LIMITS.search;
  }
  
  if (pathname.startsWith('/api/admin') || pathname.startsWith('/api/test-db')) {
    return RATE_LIMITS.admin;
  }
  
  if (pathname.startsWith('/api/book') || pathname.startsWith('/api/books')) {
    return RATE_LIMITS.books;
  }
  
  return RATE_LIMITS.general;
}
