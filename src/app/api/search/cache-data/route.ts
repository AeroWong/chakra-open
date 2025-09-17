import { db } from '../../../../../db/src/db';
import { books, people, book_recommendations } from '../../../../../db/src/schema';
import { eq } from 'drizzle-orm';
import { asyncHandler, createDatabaseError } from '@/lib/error-handler';
import { withSimpleApiHandler } from '@/lib/api-utils';

export const GET = asyncHandler(
  withSimpleApiHandler(
    async (context) => {
      try {
        // Get all books with id, title, and slug
        const booksResult = await db
          .select({
            id: books.id,
            title: books.title,
            slug: books.slug
          })
          .from(books);

        // Get only people who have made book recommendations
        const peopleResult = await db
          .select({
            id: people.id,
            name: people.name,
            slug: people.slug
          })
          .from(people)
          .innerJoin(book_recommendations, eq(people.id, book_recommendations.person_id))
          .groupBy(people.id, people.name, people.slug);

        // Return minimal data structure
        return {
          books: booksResult,
          people: peopleResult,
          timestamp: new Date().toISOString(),
          version: '1.0'
        };
        
      } catch (error) {
        // Check if it's a database-related error
        if (error instanceof Error && (
          error.message.includes('database') || 
          error.message.includes('connection') ||
          error.message.includes('query') ||
          error.message.includes('SQL')
        )) {
          throw createDatabaseError('cache data fetch', error.message);
        }
        throw error;
      }
    },
    'search_cache'
  )
);
