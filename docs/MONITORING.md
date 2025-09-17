# Monitoring & Observability

This document outlines the monitoring, logging, and observability systems for the Chakra Open platform, providing guidance for production monitoring, debugging, and performance optimization.

## 📋 Overview

The Chakra Open platform implements comprehensive monitoring through:

- **Structured Logging**: Centralized logging with different levels and formats
- **Request Tracking**: Unique request IDs for tracing user journeys
- **Error Handling**: Production-safe error reporting with detailed server logs
- **Performance Monitoring**: Response time tracking and database operation monitoring
- **Health Checks**: API endpoints for system health verification

## 🔍 Logging System

### Log Levels

The application uses four log levels with environment-specific defaults:

```typescript
const LOG_LEVELS = {
  ERROR: 'error',    // System errors, failed operations
  WARN: 'warn',      // Warnings, rate limits, deprecations
  INFO: 'info',      // General information, API requests
  DEBUG: 'debug'     // Detailed debugging information
};
```

### Environment Configuration

| Environment | Default Level | Console Output |
|-------------|---------------|----------------|
| **Development** | `debug` | Human-readable format |
| **Production** | `info` | Structured JSON format |
| **Testing** | `warn` | Minimal output |

### Log Structure

#### Development Format
```
[2024-01-15T10:30:00.000Z] INFO: API GET /api/books | Context: {
  "type": "api_request",
  "method": "GET",
  "path": "/api/books",
  "requestId": "123e4567-e89b-12d3-a456-426614174000"
}
```

#### Production Format (JSON)
```json
{
  "level": "info",
  "message": "API GET /api/books",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "context": {
    "type": "api_request",
    "method": "GET",
    "path": "/api/books",
    "requestId": "123e4567-e89b-12d3-a456-426614174000"
  }
}
```

## 📊 Request Tracking

### Request Context

Every API request generates a unique context for tracking:

```typescript
interface RequestContext {
  requestId: string;     // UUID for request tracing
  method: string;        // HTTP method (GET, POST, etc.)
  path: string;          // Request path (/api/books)
  userAgent?: string;    // User agent string
  ip?: string;           // Client IP address
  startTime: number;     // Request start timestamp
}
```

### Request Flow Tracking

1. **Request Initiation**: Unique ID generated in middleware
2. **API Processing**: Context passed through all handlers
3. **Database Operations**: Queries logged with request ID
4. **Response**: Duration and status code logged
5. **Error Handling**: Errors associated with request ID

### Headers

All responses include tracking headers:

```http
X-Request-ID: 123e4567-e89b-12d3-a456-426614174000
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 2024-01-15T10:31:00.000Z
```

## 🚨 Error Monitoring

### Error Categories

| Error Type | Status Code | Logging Level | Action Required |
|------------|-------------|---------------|-----------------|
| **Validation Error** | 400 | `warn` | Review input validation |
| **Not Found** | 404 | `info` | Normal operation |
| **Rate Limit** | 429 | `warn` | Monitor traffic patterns |
| **Database Error** | 503 | `error` | Investigate database |
| **Internal Error** | 500 | `error` | Immediate investigation |

### Error Log Structure

```json
{
  "level": "error",
  "message": "Database connection failed",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "context": {
    "type": "database_error",
    "requestId": "123e4567-e89b-12d3-a456-426614174000",
    "operation": "SELECT",
    "table": "books",
    "error": "connection timeout"
  },
  "stack": "Error: connection timeout\n    at Database.query..."
}
```

### Production Error Handling

- **Client Response**: Generic, safe error messages
- **Server Logs**: Detailed error information with stack traces
- **Request ID**: Included in both client response and server logs
- **Context Preservation**: Full request context maintained

## 📈 Performance Monitoring

### API Response Tracking

```typescript
// Automatic logging of API responses
logger.apiResponse('GET', '/api/books', 200, 150);
// Output: API GET /api/books - 200 | duration: 150ms
```

### Database Operation Monitoring

```typescript
// Database query logging
logger.dbOperation('SELECT', 'books', { 
  query: 'SELECT * FROM books WHERE slug = $1',
  params: ['lean-startup'],
  duration: 45 
});
```

### Performance Metrics

| Metric | Target | Warning | Critical |
|--------|---------|---------|----------|
| **API Response Time** | < 200ms | > 500ms | > 1000ms |
| **Database Query Time** | < 100ms | > 300ms | > 500ms |
| **Error Rate** | < 1% | > 5% | > 10% |
| **Rate Limit Hits** | < 10/hour | > 50/hour | > 100/hour |

## 🔧 Health Checks

### Database Health Check

```http
GET /api/test-db
```

**Healthy Response:**
```json
{
  "status": "connected",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "database": "postgresql",
  "responseTime": 25
}
```

**Unhealthy Response:**
```json
{
  "error": "DATABASE_ERROR",
  "message": "Database connection failed",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "requestId": "123e4567-e89b-12d3-a456-426614174000"
}
```

### Application Health Endpoints

```bash
# Basic health check
curl -I https://your-domain.com/

# Database connectivity
curl https://your-domain.com/api/test-db

# API functionality
curl https://your-domain.com/api/books?pageSize=1
```

## 📱 Monitoring Dashboards

### Recommended Monitoring Stack

#### For Vercel Deployment
- **Vercel Analytics**: Built-in performance monitoring
- **Vercel Functions**: API route monitoring and logs
- **External Database Monitoring**: Neon/Supabase dashboards

#### For Self-Hosted Deployment
- **Application Monitoring**: PM2 monitoring, Docker stats
- **Log Aggregation**: ELK Stack, Grafana Loki
- **Database Monitoring**: PostgreSQL built-in stats, pgAdmin
- **System Monitoring**: Prometheus + Grafana, Netdata

### Key Metrics to Monitor

#### Application Metrics
```typescript
// Response time distribution
api_response_time_histogram{method="GET", path="/api/books"}

// Error rate by endpoint
api_error_rate{method="GET", path="/api/books", status="500"}

// Request throughput
api_requests_total{method="GET", path="/api/books"}

// Rate limit hits
rate_limit_exceeded_total{endpoint="/api/books"}
```

#### Database Metrics
```sql
-- Active connections
SELECT count(*) FROM pg_stat_activity WHERE state = 'active';

-- Slow queries (> 1 second)
SELECT query, mean_exec_time, calls 
FROM pg_stat_statements 
WHERE mean_exec_time > 1000 
ORDER BY mean_exec_time DESC;

-- Database size
SELECT pg_size_pretty(pg_database_size('chakra_open'));

-- Table sizes
SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables WHERE schemaname = 'public' ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

## 🔍 Log Analysis

### Common Log Queries

#### Find Errors by Request ID
```bash
# Development logs
grep "123e4567-e89b-12d3-a456-426614174000" app.log

# Production JSON logs
jq '.context.requestId == "123e4567-e89b-12d3-a456-426614174000"' app.log
```

#### API Performance Analysis
```bash
# Find slow API requests (>500ms)
jq 'select(.context.type == "api_response" and (.context.duration | tonumber) > 500)' app.log

# Error rate by endpoint
jq 'select(.context.type == "api_response") | .context.path' app.log | sort | uniq -c
```

#### Database Performance
```bash
# Find slow database operations
jq 'select(.context.type == "db_operation" and (.context.duration | tonumber) > 100)' app.log

# Most queried tables
jq 'select(.context.type == "db_operation") | .context.table' app.log | sort | uniq -c
```

### Log Rotation and Retention

#### For PM2 Deployments
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'chakra-open',
    // ... other config
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    max_memory_restart: '1G',
    // Log rotation
    log_type: 'json',
    merge_logs: true,
    // External log rotation via logrotate
  }]
};
```

#### Logrotate Configuration
```bash
# /etc/logrotate.d/chakra-open
/var/log/chakra-open/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    copytruncate
    postrotate
        pm2 reloadLogs
    endscript
}
```

## 🚨 Alerting

### Critical Alerts

#### High Error Rate
```bash
# Alert when error rate > 5% in 5 minutes
error_rate_5min = (
  sum(rate(api_errors_total[5m])) / 
  sum(rate(api_requests_total[5m]))
) * 100 > 5
```

#### Database Connection Issues
```bash
# Alert when database health check fails
database_health_check{status!="connected"}
```

#### High Response Time
```bash
# Alert when 95th percentile response time > 1s
histogram_quantile(0.95, api_response_time_histogram) > 1000
```

#### Rate Limit Abuse
```bash
# Alert when rate limit hits > 100 per hour
rate(rate_limit_exceeded_total[1h]) > 100
```

### Alert Channels

#### Recommended Integrations
- **Slack/Discord**: Real-time notifications
- **Email**: Critical alerts for on-call team
- **PagerDuty**: Escalation for production issues
- **Webhooks**: Custom integrations

#### Sample Alert Configuration
```json
{
  "alerts": [
    {
      "name": "High API Error Rate",
      "condition": "error_rate_5min > 5",
      "severity": "critical",
      "channels": ["slack", "email"],
      "cooldown": "15m"
    },
    {
      "name": "Database Connection Failed",
      "condition": "database_health != 'connected'",
      "severity": "critical",
      "channels": ["slack", "pagerduty"],
      "cooldown": "5m"
    }
  ]
}
```

## 🔧 Troubleshooting

### Common Issues and Investigation

#### High API Response Times
```bash
# 1. Check API logs for slow endpoints
jq 'select(.context.type == "api_response" and (.context.duration | tonumber) > 500)' app.log | head -20

# 2. Check database performance
SELECT query, mean_exec_time, calls FROM pg_stat_statements ORDER BY mean_exec_time DESC LIMIT 10;

# 3. Check system resources
top -p $(pgrep -f "next")
```

#### Database Connection Issues
```bash
# 1. Test database connectivity
psql $DATABASE_URL -c "SELECT 1;"

# 2. Check connection pool status
SELECT count(*), state FROM pg_stat_activity GROUP BY state;

# 3. Check for long-running queries
SELECT pid, now() - pg_stat_activity.query_start AS duration, query 
FROM pg_stat_activity 
WHERE (now() - pg_stat_activity.query_start) > interval '5 minutes';
```

#### Memory Issues
```bash
# 1. Check application memory usage
ps aux | grep next

# 2. Check for memory leaks in logs
grep -i "memory\|heap\|out of memory" app.log

# 3. Monitor garbage collection (if Node.js flags enabled)
grep "gc" app.log
```

### Log Analysis Tools

#### Command Line Tools
```bash
# Install jq for JSON log parsing
brew install jq  # macOS
sudo apt install jq  # Ubuntu

# Install log analysis tools
npm install -g bunyan  # For structured JSON logs
pip install logparser  # For log pattern analysis
```

#### Log Analysis Examples
```bash
# Top error messages
jq -r 'select(.level == "error") | .message' app.log | sort | uniq -c | sort -nr

# API response time percentiles
jq -r 'select(.context.type == "api_response") | .context.duration' app.log | sort -n | awk '
  BEGIN { c = 0; sum = 0; }
  { a[c++] = $1; sum += $1; }
  END {
    ave = sum / c;
    if( (c % 2) == 1 ) { median = a[ int(c/2) ]; }
    else { median = ( a[c/2] + a[c/2-1] ) / 2; }
    print "Count: " c;
    print "Average: " ave;
    print "Median: " median;
    print "95th percentile: " a[int(c*0.95)];
  }'

# Request patterns by hour
jq -r '.timestamp' app.log | cut -c1-13 | sort | uniq -c
```

## 📊 Performance Baselines

### Expected Performance Metrics

#### API Response Times (95th percentile)
- **Simple queries** (single table): < 100ms
- **Complex queries** (joins): < 300ms
- **Paginated results**: < 200ms
- **Search operations**: < 400ms

#### Database Query Times
- **Primary key lookups**: < 10ms
- **Indexed queries**: < 50ms
- **Full table scans**: < 200ms (should be avoided)
- **Complex joins**: < 100ms

#### System Resources
- **Memory usage**: < 512MB per instance
- **CPU usage**: < 70% average
- **Database connections**: < 20 concurrent
- **Response cache hit rate**: > 80%

## 🔄 Monitoring Maintenance

### Regular Monitoring Tasks

#### Daily
- [ ] Check error rates and investigate spikes
- [ ] Review slow query reports
- [ ] Verify health check endpoints
- [ ] Monitor disk space and memory usage

#### Weekly
- [ ] Analyze performance trends
- [ ] Review and clean up old logs
- [ ] Check database statistics and optimize queries
- [ ] Update monitoring configurations if needed

#### Monthly
- [ ] Review and update alerting thresholds
- [ ] Analyze long-term performance trends
- [ ] Plan capacity upgrades if needed
- [ ] Audit monitoring coverage

### Monitoring Configuration Updates

```bash
# Update log level for debugging
export LOG_LEVEL=debug
pm2 restart chakra-open

# Reset to production level
export LOG_LEVEL=info
pm2 restart chakra-open

# Enable query logging (PostgreSQL)
ALTER SYSTEM SET log_statement = 'all';
SELECT pg_reload_conf();

# Disable verbose logging
ALTER SYSTEM SET log_statement = 'none';
SELECT pg_reload_conf();
```

This comprehensive monitoring guide provides the foundation for maintaining visibility into the Chakra Open platform's health, performance, and reliability in production environments.
```

This comprehensive MONITORING.md file provides detailed guidance for monitoring, logging, and observability of the Chakra Open platform, including structured logging, error tracking, performance monitoring, health checks, and troubleshooting procedures.
