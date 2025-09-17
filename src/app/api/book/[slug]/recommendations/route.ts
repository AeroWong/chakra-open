import { getBookRecommendations, getBookBySlug } from '@/queries/books';
import { asyncHandler, createValidationError } from '@/lib/error-handler';
import { withPaginatedResourceApiHandler } from '@/lib/api-utils';

export const GET = asyncHandler(
  withPaginatedResourceApiHandler(
    async (context, params, pagination, searchParams) => {
      // Additional slug length validation
      if (params.slug && params.slug.length > 200) {
        throw createValidationError('Book slug parameter is too long', 'slug');
      }
      
      // First, verify the book exists
      const book = await getBookBySlug(params.slug);
      if (!book) {
        throw new Error(`Book not found: ${params.slug}`);
      }

      // Get book recommendations with pagination
      return await getBookRecommendations(params.slug, pagination.page, pagination.pageSize);
    },
    'book_recommendations',
    'Book'
  )
);
