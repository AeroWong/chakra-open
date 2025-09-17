import { integer, pgTable, serial, text, timestamp, varchar } from 'drizzle-orm/pg-core';

// Book Categories
export const book_categories = pgTable('book_categories', {
  id:                 serial('id').primaryKey(),
  name:               varchar('name', { length: 255 }).notNull(),
  slug:               varchar('slug', { length: 255 }).notNull(),
  icon_url:           varchar('icon_url', { length: 500 }),
  created_at:         timestamp('created_at').notNull().defaultNow(),
  updated_at:         timestamp('updated_at').notNull().defaultNow(),
});

// Books
export const books = pgTable('books', {
  id:               serial('id').primaryKey(),
  title:            varchar('title', { length: 255 }).notNull(),
  slug:             varchar('slug', { length: 255 }).notNull(),
  description:      text('description'),
  cover_image_url:  varchar('cover_image_url', { length: 500 }),
  bookstore_url:    varchar('bookstore_url', { length: 500 }),
  created_at:       timestamp('created_at').notNull().defaultNow(),
  updated_at:       timestamp('updated_at').notNull().defaultNow(),
});

// Book Category Mappings (junction)
export const book_category_mappings = pgTable('book_category_mappings', {
  id:         serial('id').primaryKey(),
  book_id:    integer('book_id').notNull().references(() => books.id),
  category_id: integer('category_id').notNull().references(() => book_categories.id),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow(),
});

// Book Authors (junction)
export const book_authors = pgTable('book_authors', {
  id:         serial('id').primaryKey(),
  book_id:    integer('book_id').notNull().references(() => books.id),
  person_id:  integer('person_id').notNull().references(() => people.id),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow(),
});

// Book Recommendations
export const book_recommendations = pgTable('book_recommendations', {
  id:         serial('id').primaryKey(),
  book_id:    integer('book_id').notNull().references(() => books.id),
  person_id:  integer('person_id').notNull().references(() => people.id),
  excerpt:    text('excerpt'),
  source_url: varchar('source_url', { length: 500 }),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow(),
});

// People
export const people = pgTable('people', {
  id:               serial('id').primaryKey(),
  name:             varchar('name', { length: 255 }).notNull(),
  slug:             varchar('slug', { length: 255 }).notNull(),
  bio:              varchar('bio', { length: 1000 }),
  profile_image_url: varchar('profile_image_url', { length: 500 }),
  social_links:     varchar('social_links', { length: 1000 }),
  created_at:       timestamp('created_at').notNull().defaultNow(),
  updated_at:       timestamp('updated_at').notNull().defaultNow(),
});

// People Types
export const people_types = pgTable('people_types', {
  id:          serial('id').primaryKey(),
  name:        varchar('name', { length: 255 }).notNull(),
  slug:        varchar('slug', { length: 255 }).notNull(),
  created_at:  timestamp('created_at').notNull().defaultNow(),
  updated_at:  timestamp('updated_at').notNull().defaultNow(),
});

// People-Type Mappings (junction)
export const people_type_mappings = pgTable('people_type_mappings', {
  id:             serial('id').primaryKey(),
  person_id:      integer('person_id').notNull().references(() => people.id),
  people_type_id: integer('people_type_id').notNull().references(() => people_types.id),
  created_at:     timestamp('created_at').notNull().defaultNow(),
  updated_at:     timestamp('updated_at').notNull().defaultNow(),
});