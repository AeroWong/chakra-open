import { db } from '../../db/src/db';
import { eq, desc, asc, sql } from 'drizzle-orm';
import { books, book_authors, book_recommendations, book_category_mappings, book_categories, people, people_types, people_type_mappings } from '../../db/src/schema';

export interface BookWithDetails {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  cover_image_url: string | null;
  bookstore_url: string | null;
  created_at: Date;
  updated_at: Date;
  authors: Array<{
    id: number;
    name: string;
    slug: string;
    types: string[];
  }>;
  categories: Array<{
    id: number;
    name: string;
    slug: string;
    icon_url: string | null;
  }>;
}

export interface BookRecommendation {
  id: number;
  person: {
    id: number;
    name: string;
    slug: string;
    bio: string | null;
    profile_image_url: string | null;
    types: string[];
  };
  excerpt: string | null;
  source_url: string | null;
  created_at: Date;
}

export interface BookRecommendationsResponse {
  recommendations: BookRecommendation[];
  pagination: {
    totalCount: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}

export interface BookWithRecommendationCount {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  cover_image_url: string | null;
  bookstore_url: string | null;
  created_at: Date;
  updated_at: Date;
  recommendation_count: number;
}

export interface BooksListResponse {
  books: BookWithRecommendationCount[];
  pagination: {
    totalCount: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}

// Add this function to force a fresh connection
async function getFreshBookData(slug: string) {
  // Use Drizzle ORM instead of raw SQL for consistency
  const result = await db
    .select()
    .from(books)
    .where(eq(books.slug, slug))
    .limit(1);
  return result[0];
}

export async function getBookBySlug(slug: string): Promise<BookWithDetails | null> {
  try {
    // Normalize the slug to include /book/ prefix if not present
    const normalizedSlug = slug.startsWith('/book/') ? slug : `/book/${slug}`;
    
    // Try to get fresh data first
    const freshBook = await getFreshBookData(normalizedSlug);
    
    if (!freshBook) {
      return null;
    }
    
    // Use the fresh data
    const book = freshBook;
    
    // Get authors
    const authorsResult = await db
      .select({
        id: people.id,
        name: people.name,
        slug: people.slug,
      })
      .from(book_authors)
      .innerJoin(people, eq(book_authors.person_id, people.id))
      .where(eq(book_authors.book_id, book.id))
      .groupBy(people.id, people.name, people.slug);
    
    // Get author types
    const authorTypes = await Promise.all(
      authorsResult.map(async (author) => {
        const typesResult = await db
          .select({ type: people_types.name })
          .from(people_type_mappings)
          .innerJoin(people_types, eq(people_type_mappings.people_type_id, people_types.id))
          .where(eq(people_type_mappings.person_id, author.id));
        
        return {
          ...author,
          types: typesResult.map(t => t.type)
        };
      })
    );
    
    // Get categories
    const categoriesResult = await db
      .select({
        id: book_categories.id,
        name: book_categories.name,
        slug: book_categories.slug,
        icon_url: book_categories.icon_url,
      })
      .from(book_category_mappings)
      .innerJoin(book_categories, eq(book_category_mappings.category_id, book_categories.id))
      .where(eq(book_category_mappings.book_id, book.id));
    
    return {
      id: book.id,
      title: book.title,
      slug: book.slug,
      description: book.description,
      cover_image_url: book.cover_image_url,
      bookstore_url: book.bookstore_url,
      created_at: book.created_at,
      updated_at: book.updated_at,
      authors: authorTypes,
      categories: categoriesResult
    };
  } catch (error) {
    console.error('Error fetching book by slug:', error);
    return null;
  }
}

export async function getBookRecommendations(
  bookSlug: string,
  page: number = 1,
  pageSize: number = 12
): Promise<BookRecommendationsResponse> {
  try {
    // Normalize the slug to include /book/ prefix if not present
    const normalizedSlug = bookSlug.startsWith('/book/') ? bookSlug : `/book/${bookSlug}`;
    
    // Validate and set default values for pagination
    const validPage = Math.max(1, page || 1);
    const validPageSize = Math.max(1, pageSize || 12);
    const offset = (validPage - 1) * validPageSize;
    
    // Get the book ID first
    const bookResult = await db.select({ id: books.id }).from(books).where(eq(books.slug, normalizedSlug)).limit(1);
    
    if (bookResult.length === 0) {
      return {
        recommendations: [],
        pagination: {
          totalCount: 0,
          currentPage: validPage,
          totalPages: 0,
          pageSize: validPageSize
        }
      };
    }
    
    const bookId = bookResult[0].id;
    
    // Get total count
    const totalCountResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(book_recommendations)
      .where(eq(book_recommendations.book_id, bookId));
    
    const totalCount = Number(totalCountResult[0]?.count || 0);
    
    // Get recommendations
    const recommendationsResult = await db
      .select({
        id: book_recommendations.id,
        excerpt: book_recommendations.excerpt,
        source_url: book_recommendations.source_url,
        created_at: book_recommendations.created_at,
        person_id: people.id,
        person_name: people.name,
        person_slug: people.slug,
        person_bio: people.bio,
        person_profile_image_url: people.profile_image_url,
      })
      .from(book_recommendations)
      .innerJoin(people, eq(book_recommendations.person_id, people.id))
      .where(eq(book_recommendations.book_id, bookId))
      .orderBy(desc(book_recommendations.created_at))
      .limit(validPageSize)
      .offset(offset);
    
    // Get person types for each recommendation
    const recommendations = await Promise.all(
      recommendationsResult.map(async (rec) => {
        const typesResult = await db
          .select({ type: people_types.name })
          .from(people_type_mappings)
          .innerJoin(people_types, eq(people_type_mappings.people_type_id, people_types.id))
          .where(eq(people_type_mappings.person_id, rec.person_id));
        
        return {
          id: rec.id,
          person: {
            id: rec.person_id,
            name: rec.person_name,
            slug: rec.person_slug,
            bio: rec.person_bio,
            profile_image_url: rec.person_profile_image_url,
            types: typesResult.map(t => t.type)
          },
          excerpt: rec.excerpt,
          source_url: rec.source_url,
          created_at: rec.created_at
        };
      })
    );
    
    const totalPages = Math.ceil(totalCount / validPageSize);
    
    return {
      recommendations,
      pagination: {
        totalCount,
        currentPage: validPage,
        totalPages,
        pageSize: validPageSize
      }
    };
  } catch (error) {
    console.error('Error fetching book recommendations:', error);
    throw new Error('Failed to fetch book recommendations');
  }
}

export async function getAllBooksWithRecommendationCount(
  page: number = 1,
  pageSize: number = 20,
  sortBy: 'recommendations' | 'title' | 'created_at' = 'recommendations'
): Promise<BooksListResponse> {
  try {
    const offset = (page - 1) * pageSize;
    
    // Get total count
    const totalCountResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(books);
    
    const totalCount = Number(totalCountResult[0]?.count || 0);
    
    // Build order by clause
    let orderByClause;
    switch (sortBy) {
      case 'title':
        orderByClause = asc(books.title);
        break;
      case 'created_at':
        orderByClause = desc(books.created_at);
        break;
      default:
        orderByClause = desc(sql`cast(coalesce(count(distinct book_recommendations.person_id), 0) as integer)`);
        break;
    }
    
    // Get books with recommendation count - only select fields that exist in schema
    const booksResult = await db
      .select({
        id: books.id,
        title: books.title,
        slug: books.slug,
        description: books.description,
        cover_image_url: books.cover_image_url,
        bookstore_url: books.bookstore_url,
        created_at: books.created_at,
        updated_at: books.updated_at,
        recommendation_count: sql<number>`cast(coalesce(count(distinct book_recommendations.person_id), 0) as integer)`
      })
      .from(books)
      .leftJoin(book_recommendations, eq(books.id, book_recommendations.book_id))
      .groupBy(
        books.id,
        books.title,
        books.slug,
        books.description,
        books.cover_image_url,
        books.bookstore_url,
        books.created_at,
        books.updated_at
      )
      .orderBy(orderByClause, asc(books.title))
      .limit(pageSize)
      .offset(offset);
    
    const totalPages = Math.ceil(totalCount / pageSize);
    
    return {
      books: booksResult,
      pagination: {
        totalCount,
        currentPage: page,
        totalPages,
        pageSize
      }
    };
  } catch (error) {
    console.error('Error fetching books with recommendation count:', error);
    throw new Error('Failed to fetch books');
  }
}

export async function getTopRecommendedBooks(limit: number = 3): Promise<BookWithRecommendationCount[]> {
  try {
    const booksResult = await db
      .select({
        id: books.id,
        title: books.title,
        slug: books.slug,
        description: books.description,
        cover_image_url: books.cover_image_url,
        bookstore_url: books.bookstore_url,
        created_at: books.created_at,
        updated_at: books.updated_at,
        recommendation_count: sql<number>`cast(coalesce(count(distinct book_recommendations.person_id), 0) as integer)`
      })
      .from(books)
      .leftJoin(book_recommendations, eq(books.id, book_recommendations.book_id))
      .groupBy(
        books.id,
        books.title,
        books.slug,
        books.description,
        books.cover_image_url,
        books.bookstore_url,
        books.created_at,
        books.updated_at
      )
      .orderBy(desc(sql`cast(coalesce(count(distinct book_recommendations.person_id), 0) as integer)`), asc(books.title))
      .limit(limit);
    
    return booksResult;
  } catch (error) {
    console.error('Error fetching top recommended books:', error);
    return [];
  }
}

export async function getAllBookCategories(): Promise<Array<{
  id: number;
  name: string;
  slug: string;
  icon_url: string | null;
}>> {
  try {
    const categoriesResult = await db
      .select({
        id: book_categories.id,
        name: book_categories.name,
        slug: book_categories.slug,
        icon_url: book_categories.icon_url,
      })
      .from(book_categories)
      .orderBy(book_categories.name);

    return categoriesResult;
  } catch (error) {
    console.error('Error fetching book categories:', error);
    return [];
  }
}

export async function getBooksByCategory(
  categorySlug: string,
  page: number = 1,
  pageSize: number = 20
): Promise<{
  books: BookWithRecommendationCount[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalCount: number;
    hasNextPage: boolean;
  };
}> {
  try {
    // The database stores slugs with /book-categories/ prefix
    // If the slug doesn't have the prefix, add it
    let normalizedSlug = categorySlug;
    if (!normalizedSlug.startsWith('/book-categories/')) {
      normalizedSlug = `/book-categories/${normalizedSlug}`;
    }
    
    // Calculate offset
    const offset = (page - 1) * pageSize;
    
    // First, get the category ID
    const category = await db
      .select({ id: book_categories.id })
      .from(book_categories)
      .where(eq(book_categories.slug, normalizedSlug))
      .limit(1);
    
    if (category.length === 0) {
      return {
        books: [],
        pagination: {
          currentPage: page,
          totalPages: 0,
          totalCount: 0,
          hasNextPage: false
        }
      };
    }
    
    const categoryId = category[0].id;
    
    // Get total count for pagination
    const totalCountResult = await db
      .select({ count: sql<number>`count(distinct books.id)` })
      .from(books)
      .innerJoin(book_category_mappings, eq(books.id, book_category_mappings.book_id))
      .where(eq(book_category_mappings.category_id, categoryId));
    
    const totalCount = Number(totalCountResult[0]?.count || 0);
    
    // Get books with recommendation counts - only select fields that exist in schema
    const booksResult = await db
      .select({
        id: books.id,
        title: books.title,
        slug: books.slug,
        description: books.description,
        cover_image_url: books.cover_image_url,
        bookstore_url: books.bookstore_url,
        created_at: books.created_at,
        updated_at: books.updated_at,
        recommendation_count: sql<number>`cast(coalesce(count(distinct book_recommendations.person_id), 0) as integer)`
      })
      .from(books)
      .innerJoin(book_category_mappings, eq(books.id, book_category_mappings.book_id))
      .leftJoin(book_recommendations, eq(books.id, book_recommendations.book_id))
      .where(eq(book_category_mappings.category_id, categoryId))
      .groupBy(
        books.id,
        books.title,
        books.slug,
        books.description,
        books.cover_image_url,
        books.bookstore_url,
        books.created_at,
        books.updated_at
      )
      .orderBy(desc(sql`cast(coalesce(count(distinct book_recommendations.person_id), 0) as integer)`), asc(books.title))
      .limit(pageSize)
      .offset(offset);
    
    const totalPages = Math.ceil(totalCount / pageSize);
    
    return {
      books: booksResult,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        hasNextPage: page < totalPages
      }
    };
  } catch (error) {
    console.error('Error fetching books by category:', error);
    throw error;
  }
}

export async function getCategoryBySlug(slug: string): Promise<{
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon_url: string | null;
} | null> {
  try {
    // The database stores slugs with /book-categories/ prefix
    // If the slug doesn't have the prefix, add it
    let normalizedSlug = slug;
    if (!normalizedSlug.startsWith('/book-categories/')) {
      normalizedSlug = `/book-categories/${normalizedSlug}`;
    }
    
    // Use Drizzle ORM instead of raw SQL
    const result = await db
      .select({
        id: book_categories.id,
        name: book_categories.name,
        slug: book_categories.slug,
        icon_url: book_categories.icon_url,
      })
      .from(book_categories)
      .where(eq(book_categories.slug, normalizedSlug))
      .limit(1);
    
    if (result.length === 0) {
      return null;
    }
    
    return {
      id: result[0].id,
      name: result[0].name,
      slug: result[0].slug,
      description: null, // Set to null since column doesn't exist
      icon_url: result[0].icon_url,
    };
  } catch (error) {
    console.error('Error fetching category by slug:', error);
    throw error;
  }
}