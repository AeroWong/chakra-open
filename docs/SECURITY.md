# Security Documentation

This document outlines the security features, best practices, and threat mitigation strategies implemented in the Chakra Open platform.

## 🔒 Security Overview

The Chakra Open platform implements multiple layers of security to protect against common web vulnerabilities and ensure data integrity. Our security approach follows the principle of **defense in depth** with multiple security controls at different layers.

### Security Principles

- **Least Privilege**: Minimal access rights for all components
- **Defense in Depth**: Multiple security layers and controls
- **Fail Secure**: Secure defaults when systems fail
- **Security by Design**: Security considerations in all development phases
- **Zero Trust**: No implicit trust, verify everything

## 🛡️ Security Features

### 1. Rate Limiting

**Implementation**: Sliding window algorithm with per-IP tracking

```typescript
// Rate limit configurations by endpoint type
const RATE_LIMITS = {
  general: {
    windowMs: 15 * 60 * 1000,  // 15 minutes
    maxRequests: 100,          // 100 requests per 15 minutes
  },
  search: {
    windowMs: 60 * 1000,       // 1 minute  
    maxRequests: 30,           // 30 requests per minute
  },
  admin: {
    windowMs: 60 * 1000,       // 1 minute
    maxRequests: 10,           // 10 requests per minute
  }
};
```

**Protection Against**:
- DDoS attacks
- API abuse
- Brute force attacks
- Resource exhaustion

**Features**:
- Per-IP tracking with proxy support
- Configurable limits per endpoint
- Graceful degradation with `429` responses
- Automatic reset windows
- Rate limit headers for client awareness

### 2. Security Headers

**Implementation**: Comprehensive HTTP security headers on all responses

```typescript
const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',           // Prevent MIME sniffing
  'X-Frame-Options': 'DENY',                     // Prevent clickjacking
  'X-XSS-Protection': '1; mode=block',           // XSS protection
  'Referrer-Policy': 'origin-when-cross-origin', // Control referrer info
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()', // Feature policy
};
```

**Protection Against**:
- Cross-site scripting (XSS)
- Clickjacking attacks
- MIME type confusion
- Information leakage
- Unauthorized feature access

### 3. Input Validation & Sanitization

**Implementation**: Multi-layer validation using TypeScript and runtime checks

```typescript
// Parameter validation example
function validatePaginationParams(searchParams: URLSearchParams) {
  const page = parseInt(searchParams.get('page') || '1');
  const pageSize = parseInt(searchParams.get('pageSize') || '20');
  
  if (isNaN(page) || page < 1) {
    throw createValidationError('Page must be a positive integer', 'page');
  }
  
  if (isNaN(pageSize) || pageSize < 1 || pageSize > 100) {
    throw createValidationError('PageSize must be between 1 and 100', 'pageSize');
  }
  
  return { page, pageSize };
}
```

**Protection Against**:
- SQL injection (via ORM)
- NoSQL injection
- Command injection
- Path traversal
- Parameter pollution

**Features**:
- Type-safe parameters with TypeScript
- Runtime validation with error handling
- Parameterized queries via Drizzle ORM
- Input length limits
- Special character sanitization

### 4. Error Handling Security

**Implementation**: Production-safe error responses with detailed server logging

```typescript
// Production vs Development error handling
function handleApiError(error: unknown, requestId?: string) {
  const isProduction = process.env.NODE_ENV === 'production';
  
  if (isProduction) {
    // Safe, generic error message for clients
    return {
      error: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred',
      timestamp: new Date().toISOString(),
      requestId
    };
  } else {
    // Detailed error information in development
    return {
      error: error.constructor.name,
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
      requestId
    };
  }
}
```

**Protection Against**:
- Information disclosure
- Stack trace leakage
- Internal system exposure
- Debug information leakage

**Features**:
- Environment-aware error responses
- Detailed server-side logging
- Request ID tracking for debugging
- Structured error classification

### 5. Request Tracking & Audit Logging

**Implementation**: Unique request IDs with comprehensive logging

```typescript
interface RequestContext {
  requestId: string;     // UUID for request tracing
  method: string;        // HTTP method
  path: string;          // Request path
  userAgent?: string;    // User agent string
  ip?: string;           // Client IP (proxy-aware)
  startTime: number;     // Request timestamp
}
```

**Security Benefits**:
- Audit trail for all API requests
- Incident investigation capabilities
- Anomaly detection support
- Compliance logging (GDPR, SOC2)

**Features**:
- Unique UUID per request
- Proxy-aware IP detection
- Structured JSON logging in production
- Request duration tracking
- Error correlation

## 🔐 Data Protection

### 1. Database Security

**Connection Security**:
```bash
# Secure connection string with SSL
DATABASE_URL="postgresql://user:pass@host:5432/db?sslmode=require"
```

**Query Security**:
```typescript
// Safe parameterized queries via Drizzle ORM
const books = await db
  .select()
  .from(booksTable)
  .where(eq(booksTable.slug, slug))  // Parameterized, injection-safe
  .limit(1);
```

**Protection Features**:
- SSL/TLS encrypted connections
- Parameterized queries (no raw SQL)
- Connection pooling with limits
- Database user with minimal privileges
- No sensitive data in logs

### 2. Environment Variable Security

**Secure Configuration**:
```bash
# Production environment variables
NODE_ENV="production"
DATABASE_URL="postgresql://secure-connection-string"
LOG_LEVEL="info"  # Minimal logging in production

# Optional security features
JWT_SECRET="super-secure-secret-minimum-32-characters"
API_KEY="your-api-protection-key"
```

**Security Practices**:
- Separate `.env` files per environment
- No secrets in version control
- Environment-specific configurations
- Secure secret management in production

### 3. Content Security

**Image Security**:
```typescript
// Cloudinary integration with secure URLs
const imageConfig = {
  remotePatterns: [
    {
      protocol: 'https',
      hostname: 'res.cloudinary.com',  // Only trusted CDN
    },
  ],
  formats: ['image/webp', 'image/avif'],
  minimumCacheTTL: 60,
};
```

**Content Protection**:
- HTTPS-only image URLs
- Trusted CDN sources only
- Content-Type validation
- Image optimization and compression

## 🚨 Threat Mitigation

### 1. Common Web Vulnerabilities

#### Cross-Site Scripting (XSS)
**Mitigation**:
- `X-XSS-Protection` header enabled
- React's built-in XSS protection
- Content-Type headers set correctly
- No `dangerouslySetInnerHTML` usage

#### Cross-Site Request Forgery (CSRF)
**Mitigation**:
- SameSite cookie attributes (if using cookies)
- CORS policy enforcement
- Referer header validation
- No state-changing GET requests

#### Injection Attacks
**Mitigation**:
- Parameterized queries via ORM
- Input validation and sanitization
- Type-safe parameters
- No dynamic query construction

#### Clickjacking
**Mitigation**:
- `X-Frame-Options: DENY` header
- Content Security Policy (CSP)
- Frame ancestors directive

#### Information Disclosure
**Mitigation**:
- Production-safe error messages
- No sensitive data in client responses
- Structured logging with request IDs
- Environment-aware configurations

### 2. API Security

#### Authentication & Authorization
**Current State**: Public API with rate limiting
**Future Enhancement**: JWT-based authentication

```typescript
// Prepared for future authentication
interface AuthenticatedRequest extends NextRequest {
  user?: {
    id: string;
    role: string;
    permissions: string[];
  };
}
```

#### Rate Limiting
**Implementation**: Sliding window algorithm
```typescript
// Rate limiting by endpoint type
'/api/search/*': 30 requests/minute
'/api/books/*': 60 requests/minute  
'/api/admin/*': 10 requests/minute
'default': 100 requests/15 minutes
```

#### Input Validation
**Validation Layers**:
1. TypeScript compile-time validation
2. Runtime parameter validation
3. Database constraint validation
4. Business logic validation

### 3. Infrastructure Security

#### HTTPS/TLS
**Requirements**:
- TLS 1.2+ for all connections
- HSTS headers for HTTPS enforcement
- Secure cookie attributes
- Certificate management

#### Server Security
**Recommendations**:
```bash
# Firewall configuration
ufw allow 22    # SSH
ufw allow 80    # HTTP (redirect to HTTPS)
ufw allow 443   # HTTPS
ufw enable

# System updates
apt update && apt upgrade -y

# Fail2ban for SSH protection
apt install fail2ban
```

## 🔍 Security Monitoring

### 1. Security Logging

**Rate Limit Violations**:
```json
{
  "level": "warn",
  "message": "Rate limit exceeded",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "context": {
    "type": "rate_limit_exceeded",
    "clientId": "ip:192.168.1.1",
    "path": "/api/books",
    "limit": 60,
    "resetTime": "2024-01-15T10:31:00.000Z"
  }
}
```

**Security Events**:
```json
{
  "level": "warn",
  "message": "Suspicious request pattern detected",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "context": {
    "type": "security_event",
    "clientId": "ip:192.168.1.1",
    "pattern": "rapid_requests",
    "count": 50,
    "timeWindow": "60s"
  }
}
```

### 2. Security Metrics

**Key Metrics to Monitor**:
- Rate limit violations per hour
- Error rate spikes (potential attacks)
- Unusual traffic patterns
- Failed authentication attempts (future)
- Database connection anomalies

**Alerting Thresholds**:
```typescript
const securityAlerts = {
  rateLimitViolations: {
    threshold: 100,     // per hour
    severity: 'warning'
  },
  errorRateSpike: {
    threshold: 10,      // % increase
    severity: 'critical'
  },
  suspiciousPatterns: {
    threshold: 1,       // immediate
    severity: 'warning'
  }
};
```

## 🔧 Security Configuration

### 1. Production Security Checklist

#### Application Security
- [ ] Rate limiting enabled on all API routes
- [ ] Security headers configured
- [ ] Error handling sanitized for production
- [ ] Input validation implemented
- [ ] HTTPS enforced
- [ ] Environment variables secured

#### Database Security
- [ ] SSL/TLS connection enforced
- [ ] Database user with minimal privileges
- [ ] Connection pooling configured
- [ ] Query parameterization verified
- [ ] No sensitive data in logs

#### Infrastructure Security
- [ ] Firewall rules configured
- [ ] SSH key-based authentication
- [ ] System updates automated
- [ ] Log rotation configured
- [ ] Backup encryption enabled

### 2. Security Headers Configuration

```typescript
// Next.js security headers
const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on'
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload'
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block'
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY'
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  },
  {
    key: 'Referrer-Policy',
    value: 'origin-when-cross-origin'
  },
  {
    key: 'Content-Security-Policy',
    value: "default-src 'self'; img-src 'self' https://res.cloudinary.com; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';"
  }
];
```

### 3. Rate Limiting Configuration

```typescript
// Environment-specific rate limits
const getRateLimits = (env: string) => {
  if (env === 'production') {
    return {
      general: { windowMs: 15 * 60 * 1000, maxRequests: 100 },
      search: { windowMs: 60 * 1000, maxRequests: 30 },
      admin: { windowMs: 60 * 1000, maxRequests: 10 }
    };
  } else {
    return {
      general: { windowMs: 60 * 1000, maxRequests: 1000 },
      search: { windowMs: 60 * 1000, maxRequests: 300 },
      admin: { windowMs: 60 * 1000, maxRequests: 100 }
    };
  }
};
```

## 🚨 Incident Response

### 1. Security Incident Types

#### High Severity
- Data breach or unauthorized access
- Service unavailability due to attack
- Authentication bypass
- Privilege escalation

#### Medium Severity
- Rate limit abuse
- Suspicious traffic patterns
- Failed authentication attempts
- Information disclosure

#### Low Severity
- Individual rate limit violations
- Minor configuration issues
- Non-critical security warnings

### 2. Response Procedures

#### Immediate Response (0-15 minutes)
1. **Assess Impact**: Determine scope and severity
2. **Contain Threat**: Block malicious IPs if needed
3. **Preserve Evidence**: Save relevant logs
4. **Notify Team**: Alert security team

#### Investigation (15 minutes - 2 hours)
1. **Analyze Logs**: Review security and application logs
2. **Identify Root Cause**: Determine attack vector
3. **Assess Damage**: Check for data compromise
4. **Document Findings**: Create incident report

#### Recovery (2-24 hours)
1. **Implement Fixes**: Address vulnerabilities
2. **Restore Service**: Ensure normal operation
3. **Monitor**: Watch for additional attacks
4. **Update Security**: Enhance protections

### 3. Log Analysis for Security

```bash
# Find rate limit violations
jq 'select(.context.type == "rate_limit_exceeded")' app.log

# Identify suspicious IP patterns
jq -r '.context.clientId' app.log | grep "ip:" | sort | uniq -c | sort -nr

# Find error spikes
jq 'select(.level == "error")' app.log | jq -r '.timestamp' | cut -c1-13 | sort | uniq -c

# Analyze failed requests
jq 'select(.context.statusCode >= 400)' app.log | jq '.context.path' | sort | uniq -c
```

## 🔄 Security Maintenance

### 1. Regular Security Tasks

#### Daily
- [ ] Review security logs for anomalies
- [ ] Check rate limit violation reports
- [ ] Monitor error rates and patterns
- [ ] Verify system health checks

#### Weekly
- [ ] Update dependencies with security patches
- [ ] Review and rotate logs
- [ ] Check SSL certificate status
- [ ] Analyze security metrics trends

#### Monthly
- [ ] Security configuration review
- [ ] Penetration testing (if applicable)
- [ ] Security training updates
- [ ] Incident response plan review

### 2. Dependency Security

```bash
# Check for vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix

# Update dependencies
npm update

# Check outdated packages
npm outdated
```

### 3. Security Testing

```bash
# Basic security scan
nmap -sS -O target-domain.com

# SSL/TLS testing
testssl.sh target-domain.com

# HTTP security headers check
curl -I https://target-domain.com

# Rate limiting test
for i in {1..100}; do curl -s https://target-domain.com/api/books; done
```

This comprehensive security documentation provides a complete overview of the security measures implemented in the Chakra Open platform, along with procedures for maintaining and enhancing security over time.
