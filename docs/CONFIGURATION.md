# Configuration Guide

This document covers all configuration aspects of the Chakra Open platform, including environment variables, database setup, and deployment configurations.

## 📋 Overview

The application uses environment-based configuration to support different deployment environments (development, staging, production) with appropriate settings for each.

## 🔧 Environment Variables

### Required Environment Variables

Create a `.env.local` file in the project root with the following variables:

```bash
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/chakra_open"

# Application Environment
NODE_ENV="development"  # development | production | test

# Logging Configuration (Optional)
LOG_LEVEL="debug"  # debug | info | warn | error
```

## 🗄️ Database Configuration

### PostgreSQL Setup

The application requires PostgreSQL 12+ with the following configuration:

#### Development Database
```sql
-- Create database
CREATE DATABASE chakra_open_dev;

-- Create user (optional)
CREATE USER chakra_user WITH ENCRYPTED PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE chakra_open_dev TO chakra_user;
```

#### Production Database
```sql
-- Create database
CREATE DATABASE chakra_open_prod;

-- Create user with limited privileges
CREATE USER chakra_app WITH ENCRYPTED PASSWORD 'secure_password';
GRANT CONNECT ON DATABASE chakra_open_prod TO chakra_app;
GRANT USAGE ON SCHEMA public TO chakra_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO chakra_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO chakra_app;
```

### Drizzle ORM Configuration

Configuration is defined in `drizzle.config.ts`:

```typescript
export default defineConfig({
  schema: './db/src/schema.ts',        // Database schema location
  out: './db/migrations',              // Migration files output
  dialect: 'postgresql',               // Database dialect
  dbCredentials: {
    url: process.env.DATABASE_URL!,    // Connection string
  },
  verbose: true,                       // Enable verbose logging
  strict: true,                        // Enable strict mode
});
```

### Database Commands

```bash
# Generate migration files
npm run db:generate

# Run migrations
npm run db:migrate

# Push schema changes (development only)
npm run db:push

# Open database studio
npm run db:studio

# Seed database with initial data
npm run db:seed

# Clear all data (development only)
npm run db:clear

# Drop all tables (development only)
npm run db:drop
```

## 🌐 Next.js Configuration

### Core Configuration (`next.config.js`)

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Image optimization settings
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',  // Allow all HTTPS images
      },
    ],
  },
  
  // Environment-specific settings
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },
  
  // Production optimizations
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
};

module.exports = nextConfig;
```

### TypeScript Configuration (`tsconfig.json`)

Key configuration settings:

```json
{
  "compilerOptions": {
    "target": "es5",
    "lib": ["dom", "dom.iterable", "es6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

## 🧪 Testing Configuration

### Vitest Configuration (`tests/config/vitest.setup.ts`)

```typescript
import { beforeAll } from 'vitest';

beforeAll(() => {
  // Set test environment
  process.env.NODE_ENV = 'test';
  
  // Mock environment variables for testing
  process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test_db';
});
```

### Playwright Configuration (`playwright.config.js`)

```javascript
module.exports = {
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  
  projects: [
    {
      name: 'headless',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
};
```

## 🛠 Development Configuration

### Package.json Scripts

```json
{
  "scripts": {
    // Development
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    
    // Database Management
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:push": "drizzle-kit push",
    "db:studio": "drizzle-kit studio",
    "db:seed": "tsx db/seed/seed_all.ts",
    "db:clear": "tsx db/seed/clear_all_data.ts",
    "db:drop": "tsx db/seed/drop_all_tables.ts",
    
    // Testing
    "test:unit": "vitest",
    "test:unit:run": "vitest run",
    "test:e2e": "playwright test tests/e2e/",
    "test:e2e:ui": "playwright test tests/e2e/ --ui",
    "test:e2e:headed": "playwright test tests/e2e/ --headed",
    "test": "npm run test:unit && npm run test:e2e",
    "test:ci": "npm run test:unit && npm run test:e2e --reporter=html"
  }
}
```

### ESLint Configuration (`.eslintrc.json`)

```json
{
  "extends": "next/core-web-vitals",
  "rules": {
    "@typescript-eslint/no-unused-vars": "warn",
    "prefer-const": "warn"
  }
}
```

## 🚀 Production Configuration

### Environment Variables for Production

```bash
# Required Production Variables
DATABASE_URL="postgresql://user:pass@prod-host:5432/chakra_open_prod"
NODE_ENV="production"
LOG_LEVEL="info"

### Production Build Optimization

```bash
# Build for production
npm run build

# Start production server
npm run start

# Environment-specific builds
NODE_ENV=production npm run build
```

### Performance Settings

```javascript
// next.config.js - Production optimizations
const nextConfig = {
  // Compression
  compress: true,
  
  // Image optimization
  images: {
    formats: ['image/webp', 'image/avif'],
    minimumCacheTTL: 60,
  },
  
  // Bundle analyzer (development only)
  ...(process.env.ANALYZE === 'true' && {
    bundleAnalyzer: {
      enabled: true,
    },
  }),
};
```

## 🔒 Security Configuration

### Security Headers

Configured in middleware and API responses:

```javascript
const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};
```

### Rate Limiting Configuration

```typescript
// Rate limiting settings by endpoint
const RATE_LIMITS = {
  '/api/books': { windowMs: 60000, maxRequests: 100 },
  '/api/people': { windowMs: 60000, maxRequests: 100 },
  '/api/search': { windowMs: 60000, maxRequests: 60 },
  '/api/test-db': { windowMs: 60000, maxRequests: 10 },
  default: { windowMs: 60000, maxRequests: 100 },
};
```

## 📊 Logging Configuration

### Logger Settings

```typescript
class Logger {
  private isProduction = process.env.NODE_ENV === 'production';
  private logLevel = process.env.LOG_LEVEL || (this.isProduction ? 'info' : 'debug');
  
  // Log levels: debug, info, warn, error
}
```

### Log Levels by Environment

- **Development**: `debug` (all logs)
- **Production**: `info` (info, warn, error only)
- **Testing**: `warn` (warn, error only)

## 🌍 Environment-Specific Settings

### Development Environment

```bash
# .env.local (development)
NODE_ENV="development"
DATABASE_URL="postgresql://localhost:5432/chakra_open_dev"
LOG_LEVEL="debug"
```

### Production Environment

```bash
# Production environment variables
NODE_ENV="production"
DATABASE_URL="postgresql://prod-host:5432/chakra_open_prod"
LOG_LEVEL="info"
CLOUDINARY_URL="cloudinary://prod-credentials"
```

### Testing Environment

```bash
# Test environment (set in test setup)
NODE_ENV="test"
DATABASE_URL="postgresql://localhost:5432/chakra_open_test"
LOG_LEVEL="warn"
```

## 🔧 Configuration Validation

### Environment Variable Validation

```typescript
// Validate required environment variables on startup
function validateConfig() {
  const required = ['DATABASE_URL'];
  
  for (const key of required) {
    if (!process.env[key]) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
  }
}
```

### Database Connection Validation

```typescript
// Test database connection
export async function testDbConnection() {
  try {
    const result = await db.execute(sql`SELECT 1 as test`);
    return { status: 'connected', timestamp: new Date().toISOString() };
  } catch (error) {
    throw new Error(`Database connection failed: ${error.message}`);
  }
}
```

## 🚨 Common Configuration Issues

### Issue: Database Connection Failed
```bash
# Check database URL format
DATABASE_URL="postgresql://username:password@host:port/database"

# Verify database is running
pg_isready -h localhost -p 5432
```

### Issue: Migration Errors
```bash
# Reset migrations (development only)
npm run db:drop
npm run db:migrate
npm run db:seed
```

### Issue: Environment Variables Not Loading
```bash
# Ensure .env.local exists in project root
ls -la .env.local

# Check file permissions
chmod 600 .env.local
```

## 📝 Configuration Checklist

### Development Setup
- [ ] `.env.local` file created with required variables
- [ ] PostgreSQL database created and accessible
- [ ] Dependencies installed (`npm install`)
- [ ] Database migrated (`npm run db:migrate`)
- [ ] Database seeded (`npm run db:seed`)
- [ ] Development server starts (`npm run dev`)

### Production Deployment
- [ ] Production environment variables configured
- [ ] Database connection tested
- [ ] Application builds successfully (`npm run build`)
- [ ] Security headers configured
- [ ] Rate limiting enabled
- [ ] Logging configured for production
- [ ] Performance optimizations enabled

This configuration guide ensures proper setup across all environments while maintaining security and performance standards.
