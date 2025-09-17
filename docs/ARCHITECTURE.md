# Architecture Overview

This document describes the high-level architecture of the Chakra Open book recommendation platform.

## 🏗️ System Architecture

### Frontend Architecture (Next.js App Router)
```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend Layer                           │
├─────────────────────────────────────────────────────────────────┤
│  Pages & Components                                             │
│  ├── app/                    (Next.js App Router)               │
│  │   ├── page.tsx           (Home page)                        │
│  │   ├── books/             (Book listings)                    │
│  │   ├── book/[slug]/       (Book detail pages)               │
│  │   ├── people/            (Person listings)                 │
│  │   ├── person/[slug]/     (Person detail pages)             │
│  │   └── category/[slug]/   (Category pages)                  │
│  │                                                             │
│  ├── components/            (Reusable UI components)           │
│  │   ├── ui/               (Base UI components)               │
│  │   ├── layout/           (Layout components)                │
│  │   └── navigation/       (Navigation components)            │
│  │                                                             │
│  └── hooks/                (Custom React hooks)               │
│      ├── useApiData.ts     (Generic API data fetching)        │
│      └── useInfiniteScroll.ts (Infinite scroll logic)         │
└─────────────────────────────────────────────────────────────────┘
```

### Backend Architecture (API Routes)

```
┌─────────────────────────────────────────────────────────────────┐
│                         Backend Layer                           │
├─────────────────────────────────────────────────────────────────┤
│  API Routes                                                     │
│  ├── app/api/                                                  │
│  │   ├── books/             (Book listings API)               │
│  │   ├── book/[slug]/       (Single book API)                 │
│  │   ├── people/            (Person listings API)             │
│  │   ├── person/[slug]/     (Single person API)               │
│  │   ├── categories/        (Categories API)                  │
│  │   └── search/            (Search API)                      │
│  │                                                             │
│  ├── lib/                   (Utilities & middleware)           │
│  │   ├── api-utils.ts      (API route helpers)               │
│  │   ├── error-handler.ts  (Error handling)                  │
│  │   ├── rate-limit.ts     (Rate limiting)                   │
│  │   ├── logger.ts         (Logging system)                  │
│  │   └── request-context.ts (Request tracking)               │
│  │                                                             │
│  └── queries/               (Database queries)                 │
│      ├── books.ts          (Book-related queries)             │
│      ├── people.ts         (Person-related queries)           │
│      └── categories.ts     (Category queries)                 │
└─────────────────────────────────────────────────────────────────┘
```

### Database Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Database Layer                           │
├─────────────────────────────────────────────────────────────────┤
│  PostgreSQL Database                                            │
│  ├── Core Entities                                             │
│  │   ├── books             (Book information)                 │
│  │   ├── people            (Authors, recommenders)            │
│  │   ├── categories        (Book categories)                  │
│  │   └── people_types      (Person classifications)           │
│  │                                                             │
│  ├── Relationships                                             │
│  │   ├── book_authors      (Book → Author mappings)           │
│  │   ├── book_categories   (Book → Category mappings)         │
│  │   ├── book_recommendations (Book → Person mappings)        │
│  │   └── people_type_mappings (Person → Type mappings)        │
│  │                                                             │
│  └── Management                                                │
│      ├── migrations/       (Database migrations)              │
│      ├── seed/            (Data seeding scripts)              │
│      └── src/schema.ts    (Drizzle ORM schema)               │
└─────────────────────────────────────────────────────────────────┘
```

## 🔄 Data Flow

### 1. Request Flow

```
User Request → Middleware → API Route → Query Layer → Database
     ↓              ↓           ↓           ↓           ↓
Rate Limit → Security → Validation → ORM → PostgreSQL
     ↓              ↓           ↓           ↓           ↓
   Pass → Headers → Processing → Results → Response
```

### 2. Error Handling Flow

```
Error Occurs → Error Handler → Logger → Response
     ↓              ↓            ↓         ↓
Classification → Sanitization → Audit → User-Safe Message
```

### 3. Frontend Data Flow

```
Component → Custom Hook → API Call → State Update → Re-render
    ↓           ↓           ↓          ↓           ↓
User Action → useApiData → Fetch → useState → UI Update
```

## 🏛️ Design Patterns

### 1. **API Route Patterns**
- **Wrapper Functions**: `withPaginatedApiHandler`, `withSingleResourceApiHandler`
- **Consistent Error Handling**: Centralized error processing
- **Request Context**: Unique request tracking
- **Response Standards**: Uniform API response format

### 2. **Frontend Patterns**
- **Custom Hooks**: Reusable data fetching logic
- **Component Composition**: Modular UI components
- **Type Safety**: Full TypeScript coverage
- **Responsive Design**: Mobile-first approach

### 3. **Database Patterns**
- **ORM Layer**: Drizzle for type-safe queries
- **Migration System**: Version-controlled schema changes
- **Relationship Modeling**: Normalized data structure
- **Query Optimization**: Efficient data retrieval

## 🛡️ Security Architecture

### 1. **Rate Limiting**
- Sliding window algorithm
- Per-IP request tracking
- Configurable limits per endpoint
- Graceful degradation

### 2. **Error Handling**
- Production-safe error messages
- Detailed server-side logging
- Request tracking for audit
- Security header injection

### 3. **Data Protection**
- Input validation
- SQL injection prevention (ORM)
- XSS protection headers
- CORS configuration

## 📊 Performance Considerations

### 1. **Frontend Optimizations**
- Next.js App Router for optimal loading
- Image optimization with Cloudinary
- Infinite scroll for large datasets
- Component lazy loading

### 2. **Backend Optimizations**
- Database query optimization
- Response caching strategies
- Connection pooling
- Efficient pagination

### 3. **Database Optimizations**
- Proper indexing strategy
- Normalized schema design
- Query performance monitoring
- Connection management

## 🔧 Development Workflow

### 1. **Code Organization**
- Feature-based folder structure
- Separation of concerns
- Reusable utilities
- Type definitions centralization

### 2. **Testing Strategy**
- Unit tests for utilities
- Integration tests for API routes
- E2E tests for user journeys
- Continuous testing pipeline

### 3. **Quality Assurance**
- TypeScript for type safety
- ESLint for code consistency
- Automated testing
- Code review process

## 🚀 Deployment Architecture

### 1. **Production Environment**
- Vercel hosting platform
- PostgreSQL database
- Environment-based configuration
- Automated deployments

### 2. **Monitoring & Observability**
- Structured logging
- Error tracking
- Performance monitoring
- Request tracing

This architecture provides a scalable, maintainable, and secure foundation for the book recommendation platform.
```

## 3. **docs/API_REFERENCE.md**

```markdown
# API Reference

Complete reference for all API endpoints in the Chakra Open platform.

## 📋 Base Information

- **Base URL**: `http://localhost:3000/api` (development)
- **Authentication**: None (public API with rate limiting)
- **Rate Limits**: Vary by endpoint (see Security section)
- **Response Format**: JSON
- **Request ID**: All responses include `X-Request-ID` header

## 🔗 Endpoints Overview

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/books` | GET | List books with pagination |
| `/book/{slug}` | GET | Get single book details |
| `/book/{slug}/recommendations` | GET | Get book recommendations |
| `/people` | GET | List people with pagination |
| `/person/{slug}` | GET | Get single person details |
| `/person/{slug}/recommendations` | GET | Get person's recommendations |
| `/people/types` | GET | Get person types |
| `/categories` | GET | List all categories |
| `/category/{slug}` | GET | Get category books |
| `/category/{slug}/info` | GET | Get category information |
| `/search/cache-data` | GET | Get search cache data |
| `/test-db` | GET | Database connection test |

## 📚 Books API

### List Books
```http
GET /api/books
```

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `pageSize` (number, optional): Items per page (default: 20, max: 100)
- `search` (string, optional): Search query
- `sort` (string, optional): Sort field (`title`, `created_at`)
- `order` (string, optional): Sort order (`asc`, `desc`)

**Response:**
```json
{
  "books": [
    {
      "id": 1,
      "title": "The Lean Startup",
      "slug": "the-lean-startup",
      "description": "How Today's Entrepreneurs Use Continuous Innovation...",
      "cover_image_url": "https://example.com/cover.jpg",
      "bookstore_url": "https://amazon.com/dp/...",
      "recommendation_count": 15,
      "authors": [
        {
          "id": 1,
          "name": "Eric Ries",
          "slug": "eric-ries"
        }
      ],
      "categories": [
        {
          "id": 1,
          "name": "Business",
          "slug": "business"
        }
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 150,
    "totalPages": 8,
    "hasNext": true,
    "hasPrevious": false
  }
}
```

### Get Single Book
```http
GET /api/book/{slug}
```

**Path Parameters:**
- `slug` (string, required): Book slug identifier

**Response:**
```json
{
  "id": 1,
  "title": "The Lean Startup",
  "slug": "the-lean-startup",
  "description": "How Today's Entrepreneurs Use Continuous Innovation...",
  "cover_image_url": "https://example.com/cover.jpg",
  "bookstore_url": "https://amazon.com/dp/...",
  "authors": [
    {
      "id": 1,
      "name": "Eric Ries",
      "slug": "eric-ries"
    }
  ],
  "categories": [
    {
      "id": 1,
      "name": "Business",
      "slug": "business"
    }
  ],
  "created_at": "2024-01-15T10:30:00.000Z",
  "updated_at": "2024-01-15T10:30:00.000Z"
}
```

### Get Book Recommendations
```http
GET /api/book/{slug}/recommendations
```

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `pageSize` (number, optional): Items per page (default: 20, max: 50)

**Response:**
```json
{
  "recommendations": [
    {
      "id": 1,
      "person": {
        "id": 1,
        "name": "Elon Musk",
        "slug": "elon-musk",
        "bio": "CEO of Tesla and SpaceX"
      },
      "created_at": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 15,
    "totalPages": 1,
    "hasNext": false,
    "hasPrevious": false
  }
}
```

## 👥 People API

### List People
```http
GET /api/people
```

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `pageSize` (number, optional): Items per page (default: 20, max: 100)
- `search` (string, optional): Search query
- `type` (string, optional): Person type filter
- `sort` (string, optional): Sort field (`name`, `created_at`)
- `order` (string, optional): Sort order (`asc`, `desc`)

**Response:**
```json
{
  "people": [
    {
      "id": 1,
      "name": "Elon Musk",
      "slug": "elon-musk",
      "bio": "CEO of Tesla and SpaceX",
      "image_url": "https://example.com/elon.jpg",
      "recommendation_count": 25,
      "types": [
        {
          "id": 1,
          "name": "Entrepreneur",
          "slug": "entrepreneur"
        }
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 75,
    "totalPages": 4,
    "hasNext": true,
    "hasPrevious": false
  }
}
```

### Get Single Person
```http
GET /api/person/{slug}
```

**Response:**
```json
{
  "id": 1,
  "name": "Elon Musk",
  "slug": "elon-musk",
  "bio": "CEO of Tesla and SpaceX",
  "image_url": "https://example.com/elon.jpg",
  "types": [
    {
      "id": 1,
      "name": "Entrepreneur",
      "slug": "entrepreneur"
    }
  ],
  "created_at": "2024-01-15T10:30:00.000Z",
  "updated_at": "2024-01-15T10:30:00.000Z"
}
```

### Get Person's Recommendations
```http
GET /api/person/{slug}/recommendations
```

**Response:**
```json
{
  "recommendations": [
    {
      "id": 1,
      "book": {
        "id": 1,
        "title": "The Lean Startup",
        "slug": "the-lean-startup",
        "cover_image_url": "https://example.com/cover.jpg",
        "authors": [
          {
            "id": 1,
            "name": "Eric Ries",
            "slug": "eric-ries"
          }
        ]
      },
      "created_at": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 25,
    "totalPages": 2,
    "hasNext": true,
    "hasPrevious": false
  }
}
```

### Get Person Types
```http
GET /api/people/types
```

**Response:**
```json
{
  "types": [
    {
      "id": 1,
      "name": "Entrepreneur",
      "slug": "entrepreneur"
    },
    {
      "id": 2,
      "name": "Author",
      "slug": "author"
    }
  ]
}
```

## 📂 Categories API

### List Categories
```http
GET /api/categories
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Business",
    "slug": "business",
    "book_count": 45
  },
  {
    "id": 2,
    "name": "Technology",
    "slug": "technology",
    "book_count": 32
  }
]
```

### Get Category Books
```http
GET /api/category/{slug}
```

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `pageSize` (number, optional): Items per page (default: 20, max: 100)

**Response:**
```json
{
  "books": [
    {
      "id": 1,
      "title": "The Lean Startup",
      "slug": "the-lean-startup",
      "cover_image_url": "https://example.com/cover.jpg",
      "recommendation_count": 15,
      "authors": [
        {
          "id": 1,
          "name": "Eric Ries",
          "slug": "eric-ries"
        }
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 45,
    "totalPages": 3,
    "hasNext": true,
    "hasPrevious": false
  }
}
```

### Get Category Info
```http
GET /api/category/{slug}/info
```

**Response:**
```json
{
  "id": 1,
  "name": "Business",
  "slug": "business",
  "description": "Books about business, entrepreneurship, and management",
  "book_count": 45,
  "created_at": "2024-01-15T10:30:00.000Z",
  "updated_at": "2024-01-15T10:30:00.000Z"
}
```

## 🔍 Search API

### Get Search Cache Data
```http
GET /api/search/cache-data
```

**Response:**
```json
{
  "books": [
    {
      "id": 1,
      "title": "The Lean Startup",
      "slug": "the-lean-startup",
      "authors": ["Eric Ries"]
    }
  ],
  "people": [
    {
      "id": 1,
      "name": "Elon Musk",
      "slug": "elon-musk"
    }
  ],
  "categories": [
    {
      "id": 1,
      "name": "Business",
      "slug": "business"
    }
  ]
}
```

## 🔧 Utility API

### Test Database Connection
```http
GET /api/test-db
```

**Response:**
```json
{
  "status": "connected",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "database": "postgresql"
}
```

## ⚠️ Error Responses

All API endpoints return consistent error responses:

```json
{
  "error": "VALIDATION_ERROR",
  "message": "Invalid request parameters",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "requestId": "123e4567-e89b-12d3-a456-426614174000"
}
```

### Error Types

- `VALIDATION_ERROR` (400): Invalid request parameters
- `NOT_FOUND` (404): Resource not found
- `RATE_LIMIT_EXCEEDED` (429): Too many requests
- `INTERNAL_SERVER_ERROR` (500): Server error

## 🛡️ Rate Limiting

Rate limits vary by endpoint:

- **General API**: 100 requests per minute
- **Search endpoints**: 60 requests per minute  
- **Database test**: 10 requests per minute

Rate limit headers are included in all responses:
- `X-RateLimit-Limit`: Maximum requests allowed
- `X-RateLimit-Remaining`: Requests remaining in window
- `X-RateLimit-Reset`: When the rate limit resets
- `X-RateLimit-Window`: Rate limit window duration

## 📝 Request Headers

All API responses include these headers:

- `X-Request-ID`: Unique request identifier
- `X-Content-Type-Options`: nosniff
- `X-Frame-Options`: DENY
- `X-XSS-Protection`: 1; mode=block

## 🔄 Pagination

Paginated endpoints use consistent pagination format:

```json
{
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 150,
    "totalPages": 8,
    "hasNext": true,
    "hasPrevious": false
  }
}
```

## 📊 Response Times

Typical response times:
- Simple queries: < 100ms
- Paginated lists: < 200ms
- Complex joins: < 300ms
- Search operations: < 400ms
```
