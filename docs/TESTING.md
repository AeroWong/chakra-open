# Testing Documentation

This document provides comprehensive guidance on the testing strategy, frameworks, and practices used in the Chakra Open platform.

## 📋 Testing Overview

The Chakra Open platform implements a comprehensive testing strategy with multiple layers of testing to ensure reliability, performance, and user experience quality.

### Testing Philosophy

- **Test-Driven Development**: Write tests before or alongside implementation
- **Comprehensive Coverage**: Unit, integration, and end-to-end testing
- **Quality Gates**: All tests must pass before deployment
- **Continuous Testing**: Automated testing in CI/CD pipeline
- **Regression Prevention**: Tests serve as living documentation

### Testing Pyramid

```markdown
```
                    /\
                   /  \
                  / E2E \ (37 tests)
                 /______\
                /        \
               / Integration \
              /______________\
             /                \
            /   Unit Tests     \ (87 tests)
           /__________________\
```

## 🧪 Testing Stack

### Unit Testing
- **Framework**: Vitest
- **Environment**: jsdom
- **Mocking**: Vitest built-in mocking
- **Coverage**: Code coverage reporting
- **Location**: `tests/unit/`

### End-to-End Testing
- **Framework**: Playwright
- **Browser**: Headless Chrome
- **Environment**: Full application stack
- **Reporting**: HTML reports with traces
- **Location**: `tests/e2e/`

### Testing Utilities
- **Setup**: Custom test configuration
- **Mocks**: Next.js and external service mocks
- **Fixtures**: Test data and helpers
- **Assertions**: Extended matchers for better testing

## 🔧 Configuration

### Vitest Configuration

```typescript
// vitest.config.ts
export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/config/vitest.setup.ts'],
    include: ['tests/unit/**/*.{test,spec}.{js,ts,tsx}'],
    exclude: ['tests/e2e/**/*'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

### Playwright Configuration

```javascript
// playwright.config.js
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
});
```

## 🎯 Unit Testing

### Current Coverage: 87 Tests

#### Test Categories

1. **API Utilities** (`api-utils.test.ts`)
   - Request parsing and validation
   - Response formatting
   - Error handling wrappers
   - Pagination utilities

2. **Error Handling** (`error-handler.test.ts`)
   - Custom error classes
   - Error classification
   - Production-safe error responses
   - Logging integration

3. **Rate Limiting** (`rate-limit.test.ts`)
   - Sliding window algorithm
   - Client identification
   - Configuration management
   - Edge cases and boundary conditions

### Unit Test Structure

```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { targetFunction } from '@/lib/target-module';

describe('Module Name', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Setup test environment
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Function Name', () => {
    it('should handle normal case correctly', () => {
      // Arrange
      const input = 'test-input';
      
      // Act
      const result = targetFunction(input);
      
      // Assert
      expect(result).toBe('expected-output');
    });

    it('should handle edge case appropriately', () => {
      // Test edge cases, error conditions, etc.
    });
  });
});
```

### Testing Patterns

#### 1. Mocking External Dependencies

```typescript
// Mock Next.js modules
vi.mock('next/server', () => ({
  NextRequest: vi.fn(),
  NextResponse: {
    json: vi.fn(() => ({ status: 200 })),
  },
}));

// Mock database operations
vi.mock('@/queries/books', () => ({
  getBookBySlug: vi.fn(),
  getBooksWithPagination: vi.fn(),
}));
```

#### 2. Testing Async Functions

```typescript
it('should handle async operations correctly', async () => {
  // Arrange
  const mockData = { id: 1, title: 'Test Book' };
  vi.mocked(getBookBySlug).mockResolvedValue(mockData);
  
  // Act
  const result = await fetchBookData('test-slug');
  
  // Assert
  expect(result).toEqual(mockData);
  expect(getBookBySlug).toHaveBeenCalledWith('test-slug');
});
```

#### 3. Testing Error Conditions

```typescript
it('should handle database errors gracefully', async () => {
  // Arrange
  const dbError = new Error('Connection failed');
  vi.mocked(getBookBySlug).mockRejectedValue(dbError);
  
  // Act & Assert
  await expect(fetchBookData('test-slug')).rejects.toThrow('Connection failed');
});
```

#### 4. Testing Rate Limiting

```typescript
it('should block requests after limit exceeded', () => {
  const identifier = 'test-user';
  const windowMs = 60000;
  const maxRequests = 3;
  
  // Make requests up to limit
  for (let i = 0; i < maxRequests; i++) {
    const result = rateLimiter.checkLimit(identifier, windowMs, maxRequests);
    expect(result.allowed).toBe(true);
  }
  
  // Next request should be blocked
  const blockedResult = rateLimiter.checkLimit(identifier, windowMs, maxRequests);
  expect(blockedResult.allowed).toBe(false);
  expect(blockedResult.remaining).toBe(0);
});
```

## 🌐 End-to-End Testing

### Current Coverage: 37 Tests

#### Test Categories by Navigation Flow

1. **Home Navigation** (4 tests)
   - Page loading and title verification
   - Hero section display
   - Featured content visibility
   - Category navigation

2. **Book Navigation** (8 tests)
   - Book listing page functionality
   - Individual book page display
   - Book detail information
   - Purchase link functionality

3. **People Navigation** (6 tests)
   - People listing page
   - Individual person profiles
   - Recommendation displays
   - Person type filtering

4. **Search Navigation** (3 tests)
   - Search functionality
   - Result filtering
   - Search result navigation

5. **Mobile Navigation** (4 tests)
   - Mobile menu functionality
   - Touch interactions
   - Responsive design verification
   - Mobile-specific features

6. **Cross-Page Navigation** (5 tests)
   - Navigation between different sections
   - Breadcrumb functionality
   - Deep linking
   - Back button behavior

7. **Error Handling** (4 tests)
   - 404 page handling
   - Error recovery
   - Graceful degradation
   - Error message display

8. **Footer & Brand Navigation** (3 tests)
   - Footer link functionality
   - Legal page navigation
   - Brand consistency

### E2E Test Structure

```typescript
import { test, expect } from '@playwright/test';

test.describe('Feature Name', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('domcontentloaded');
  });

  test('should perform user journey correctly', async ({ page }) => {
    // Navigate to specific
