# Database Documentation

This document provides comprehensive information about the PostgreSQL database schema, relationships, and data management for the Chakra Open platform.

## 📋 Overview

The application uses **PostgreSQL** as the primary database with **Drizzle ORM** for type-safe database operations. The schema is designed to support a book recommendation platform with complex relationships between books, people, categories, and recommendations.

## 🏗️ Database Architecture

### Core Entities
- **Books**: Central entity containing book information
- **People**: Authors and recommenders 
- **Categories**: Book categorization system

### Junction Tables
- **Book Authors**: Many-to-many relationship between books and authors
- **Book Recommendations**: Many-to-many relationship between books and recommenders
- **Book Category Mappings**: Many-to-many relationship between books and categories
- **People Type Mappings**: Many-to-many relationship between people and their types

## 📊 Entity Relationship Diagram
- schema_design_1.7.png

## 🗂️ Table Definitions

### 1. Books Table

**Purpose**: Stores core book information

```sql
CREATE TABLE books (
  id               SERIAL PRIMARY KEY,
  title            VARCHAR(255) NOT NULL,
  slug             VARCHAR(255) NOT NULL,
  description      TEXT,
  cover_image_url  VARCHAR(500),
  bookstore_url    VARCHAR(500),
  created_at       TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMP NOT NULL DEFAULT NOW()
);
```

**Key Fields**:
- `slug`: URL-friendly identifier for routing
- `description`: Book description/summary
- `cover_image_url`: Cloudinary or external image URL
- `bookstore_url`: Purchase link (usually Amazon)

### 2. People Table

**Purpose**: Stores information about authors and recommenders

```sql
CREATE TABLE people (
  id                SERIAL PRIMARY KEY,
  name              VARCHAR(255) NOT NULL,
  slug              VARCHAR(255) NOT NULL,
  bio               VARCHAR(1000),
  profile_image_url VARCHAR(500),
  social_links      VARCHAR(1000),
  created_at        TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMP NOT NULL DEFAULT NOW()
);
```

**Key Fields**:
- `bio`: Person's biography/description
- `profile_image_url`: Profile photo URL
- `social_links`: JSON string of social media links

### 3. Book Categories Table

**Purpose**: Hierarchical book categorization system

```sql
CREATE TABLE book_categories (
  id                 SERIAL PRIMARY KEY,
  name               VARCHAR(255) NOT NULL,
  slug               VARCHAR(255) NOT NULL,
  icon_url           VARCHAR(500),
  parent_category_id INTEGER REFERENCES book_categories(id),
  created_at         TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMP NOT NULL DEFAULT NOW()
);
```

**Key Features**:
- **Hierarchical**: Self-referencing for subcategories
- `parent_category_id`: Links to parent category for nesting
- `icon_url`: Category icon for UI display

### 4. People Types Table

**Purpose**: Classification system for people (Author, Entrepreneur, etc.)

```sql
CREATE TABLE people_types (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(255) NOT NULL,
  slug       VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

**Common Types**:
- Author
- Entrepreneur  
- CEO
- Investor
- Academic
- Thought Leader

### 5. Users Table

**Purpose**: User authentication and authorization (future feature)

```sql
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(50) NOT NULL DEFAULT 'user',
  permissions   TEXT[] DEFAULT ARRAY['read:books'],
  created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMP NOT NULL DEFAULT NOW()
);
```

## 🔗 Junction Tables (Relationships)

### 1. Book Authors

**Purpose**: Many-to-many relationship between books and their authors

```sql
CREATE TABLE book_authors (
  id         SERIAL PRIMARY KEY,
  book_id    INTEGER NOT NULL REFERENCES books(id),
  person_id  INTEGER NOT NULL REFERENCES people(id),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

### 2. Book Recommendations

**Purpose**: Many-to-many relationship between books and their recommenders

```sql
CREATE TABLE book_recommendations (
  id         SERIAL PRIMARY KEY,
  book_id    INTEGER NOT NULL REFERENCES books(id),
  person_id  INTEGER NOT NULL REFERENCES people(id),
  excerpt    TEXT,
  source_url VARCHAR(500),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

**Key Fields**:
- `excerpt`: Quote or excerpt from the recommendation
- `source_url`: Link to original recommendation source

### 3. Book Category Mappings

**Purpose**: Many-to-many relationship between books and categories

```sql
CREATE TABLE book_category_mappings (
  id          SERIAL PRIMARY KEY,
  book_id     INTEGER NOT NULL REFERENCES books(id),
  category_id INTEGER NOT NULL REFERENCES book_categories(id),
  created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMP NOT NULL DEFAULT NOW()
);
```

### 4. People Type Mappings

**Purpose**: Many-to-many relationship between people and their types

```sql
CREATE TABLE people_type_mappings (
  id             SERIAL PRIMARY KEY,
  person_id      INTEGER NOT NULL REFERENCES people(id),
  people_type_id INTEGER NOT NULL REFERENCES people_types(id),
  created_at     TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMP NOT NULL DEFAULT NOW()
);
```

## 🔑 Indexes and Constraints

### Primary Keys
- All tables use `SERIAL` auto-incrementing primary keys
- Named consistently as `id` across all tables

### Foreign Key Constraints
```sql
-- Book Authors
ALTER TABLE book_authors 
  ADD CONSTRAINT book_authors_book_id_books_id_fk 
  FOREIGN KEY (book_id) REFERENCES books(id);

ALTER TABLE book_authors 
  ADD CONSTRAINT book_authors_person_id_people_id_fk 
  FOREIGN KEY (person_id) REFERENCES people(id);

-- Book Recommendations
ALTER TABLE book_recommendations 
  ADD CONSTRAINT book_recommendations_book_id_books_id_fk 
  FOREIGN KEY (book_id) REFERENCES books(id);

ALTER TABLE book_recommendations 
  ADD CONSTRAINT book_recommendations_person_id_people_id_fk 
  FOREIGN KEY (person_id) REFERENCES people(id);

-- Category Mappings
ALTER TABLE book_category_mappings 
  ADD CONSTRAINT book_category_mappings_book_id_books_id_fk 
  FOREIGN KEY (book_id) REFERENCES books(id);

ALTER TABLE book_category_mappings 
  ADD CONSTRAINT book_category_mappings_category_id_book_categories_id_fk 
  FOREIGN KEY (category_id) REFERENCES book_categories(id);

-- People Type Mappings
ALTER TABLE people_type_mappings 
  ADD CONSTRAINT people_type_mappings_person_id_people_id_fk 
  FOREIGN KEY (person_id) REFERENCES people(id);

ALTER TABLE people_type_mappings 
  ADD CONSTRAINT people_type_mappings_people_type_id_people_types_id_fk 
  FOREIGN KEY (people_type_id) REFERENCES people_types(id);

-- Self-referencing Category Hierarchy
ALTER TABLE book_categories 
  ADD CONSTRAINT book_categories_parent_category_id_book_categories_id_fk 
  FOREIGN KEY (parent_category_id) REFERENCES book_categories(id);
```

### Recommended Indexes

```sql
-- Performance indexes for common queries
CREATE INDEX idx_books_slug ON books(slug);
CREATE INDEX idx_people_slug ON people(slug);
CREATE INDEX idx_book_categories_slug ON book_categories(slug);
CREATE INDEX idx_book_authors_book_id ON book_authors(book_id);
CREATE INDEX idx_book_authors_person_id ON book_authors(person_id);
CREATE INDEX idx_book_recommendations_book_id ON book_recommendations(book_id);
CREATE INDEX idx_book_recommendations_person_id ON book_recommendations(person_id);
CREATE INDEX idx_book_category_mappings_book_id ON book_category_mappings(book_id);
CREATE INDEX idx_book_category_mappings_category_id ON book_category_mappings(category_id);
CREATE INDEX idx_people_type_mappings_person_id ON people_type_mappings(person_id);
```

## 🗃️ Data Management

### Migration System

**Location**: `db/migrations/`

**Migration Files**:
- `0000_flippant_bloodstorm.sql`: Initial people table
- `0001_aberrant_lily_hollister.sql`: Books table creation
- `0002_lively_swarm.sql`: People types and mappings
- `0003_safe_lake.sql`: Main schema with all relationships
- `0004_goofy_flatman.sql`: Schema refinements

**Commands**:
```bash
# Generate new migration
npm run db:generate

# Run pending migrations
npm run db:migrate

# Push schema changes (dev only)
npm run db:push
```

### Data Seeding

**Location**: `db/seed/`

**Seed Files**:
- `seed_all.ts`: Complete database seeding
- `clear_all_data.ts`: Clear all table data
- `drop_all_tables.ts`: Drop all tables

**Commands**:
```bash
# Seed database with initial data
npm run db:seed

# Clear all data (keep structure)
npm run db:clear

# Drop all tables (destructive)
npm run db:drop
```

### Sample Seed Data Structure

```typescript
// Books
const sampleBooks = [
  {
    title: "The Lean Startup",
    slug: "the-lean-startup",
    description: "How Today's Entrepreneurs Use Continuous Innovation...",
    cover_image_url: "https://res.cloudinary.com/...",
    bookstore_url: "https://amazon.com/dp/..."
  }
];

// People
const samplePeople = [
  {
    name: "Eric Ries",
    slug: "eric-ries",
    bio: "Entrepreneur and author of The Lean Startup",
    profile_image_url: "https://res.cloudinary.com/...",
    social_links: '{"twitter": "@ericries", "website": "http://theleanstartup.com"}'
  }
];

// Categories
const sampleCategories = [
  {
    name: "Business",
    slug: "business",
    icon_url: "https://res.cloudinary.com/..."
  }
];
```

## 🔍 Common Queries

### Get Book with Authors and Categories

```sql
SELECT 
  b.id,
  b.title,
  b.slug,
  b.description,
  b.cover_image_url,
  b.bookstore_url,
  ARRAY_AGG(DISTINCT jsonb_build_object('id', p.id, 'name', p.name, 'slug', p.slug)) as authors,
  ARRAY_AGG(DISTINCT jsonb_build_object('id', bc.id, 'name', bc.name, 'slug', bc.slug)) as categories
FROM books b
LEFT JOIN book_authors ba ON b.id = ba.book_id
LEFT JOIN people p ON ba.person_id = p.id
LEFT JOIN book_category_mappings bcm ON b.id = bcm.book_id
LEFT JOIN book_categories bc ON bcm.category_id = bc.id
WHERE b.slug = $1
GROUP BY b.id;
```

### Get Person with Recommendations

```sql
SELECT 
  p.id,
  p.name,
  p.slug,
  p.bio,
  p.profile_image_url,
  COUNT(br.id) as recommendation_count
FROM people p
LEFT JOIN book_recommendations br ON p.id = br.person_id
WHERE p.slug = $1
GROUP BY p.id;
```

### Get Books by Category

```sql
SELECT 
  b.id,
  b.title,
  b.slug,
  b.cover_image_url,
  COUNT(br.id) as recommendation_count
FROM books b
LEFT JOIN book_category_mappings bcm ON b.id = bcm.book_id
LEFT JOIN book_categories bc ON bcm.category_id = bc.id
LEFT JOIN book_recommendations br ON b.id = br.book_id
WHERE bc.slug = $1
GROUP BY b.id
ORDER BY recommendation_count DESC;
```

## 📊 Database Statistics

### Typical Data Volumes
- **Books**: ~500-2000 records
- **People**: ~200-1000 records  
- **Categories**: ~20-50 records
- **Book Recommendations**: ~2000-10000 records
- **Book Authors**: ~500-2000 records
- **Category Mappings**: ~1000-5000 records

### Storage Considerations
- **Text fields**: Use `TEXT` for unlimited length content
- **VARCHAR limits**: Generous limits to avoid truncation
- **Image URLs**: 500 character limit for Cloudinary URLs
- **JSON fields**: `social_links` stored as JSON string

## 🔧 Database Maintenance

### Backup Strategy

```bash
# Full database backup
pg_dump -h localhost -U username -d chakra_open > backup_$(date +%Y%m%d).sql

# Schema-only backup
pg_dump -h localhost -U username -d chakra_open --schema-only > schema_backup.sql

# Data-only backup
pg_dump -h localhost -U username -d chakra_open --data-only > data_backup.sql
```

### Performance Monitoring

```sql
-- Check table sizes
SELECT 
  schemaname,
  tablename,
  attname,
  n_distinct,
  correlation
FROM pg_stats
WHERE schemaname = 'public'
ORDER BY tablename, attname;

-- Check index usage
SELECT 
  indexrelname,
  idx_tup_read,
  idx_tup_fetch
FROM pg_stat_user_indexes
ORDER BY idx_tup_read DESC;
```

### Data Integrity Checks

```sql
-- Check for orphaned records
SELECT COUNT(*) FROM book_authors ba
LEFT JOIN books b ON ba.book_id = b.id
WHERE b.id IS NULL;

-- Check for missing slugs
SELECT COUNT(*) FROM books WHERE slug IS NULL OR slug = '';

-- Verify foreign key constraints
SELECT COUNT(*) FROM book_recommendations br
LEFT JOIN books b ON br.book_id = b.id
LEFT JOIN people p ON br.person_id = p.id
WHERE b.id IS NULL OR p.id IS NULL;
```

## 🚨 Troubleshooting

### Common Issues

**Issue**: Migration fails with foreign key constraint error
```bash
# Check for orphaned records before migration
SELECT * FROM book_authors ba 
LEFT JOIN books b ON ba.book_id = b.id 
WHERE b.id IS NULL;

# Clean up orphaned records
DELETE FROM book_authors 
WHERE book_id NOT IN (SELECT id FROM books);
```

**Issue**: Duplicate slug violations
```bash
# Find duplicates
SELECT slug, COUNT(*) FROM books 
GROUP BY slug HAVING COUNT(*) > 1;

# Generate unique slugs
UPDATE books SET slug = slug || '-' || id 
WHERE id IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY slug ORDER BY id) as rn
    FROM books
  ) t WHERE rn > 1
);
```

**Issue**: Performance problems with large datasets
```sql
-- Add missing indexes
CREATE INDEX CONCURRENTLY idx_books_created_at ON books(created_at);
CREATE INDEX CONCURRENTLY idx_people_name ON people(name);

-- Analyze tables for query optimization
ANALYZE books;
ANALYZE people;
ANALYZE book_recommendations;
```

This comprehensive database documentation covers all aspects of the PostgreSQL schema, from basic table structures to advanced querying patterns and maintenance procedures.