import { getBookBySlug } from '@/queries/books';
import { asyncHandler, createValidationError } from '@/lib/error-handler';
import { withSingleResourceApiHandler } from '@/lib/api-utils';

export const GET = asyncHandler(
  withSingleResourceApiHandler(
    async (context, params) => {
      // Additional slug length validation
      if (params.slug && params.slug.length > 200) {
        throw createValidationError('Slug parameter is too long', 'slug');
      }
      
      return await getBookBySlug(params.slug);
    },
    'books',
    'Book'
  )
);
