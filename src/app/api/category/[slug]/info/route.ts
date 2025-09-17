import { getCategoryBySlug } from '@/queries/books';
import { asyncHandler, createValidationError } from '@/lib/error-handler';
import { withSingleResourceApiHandler } from '@/lib/api-utils';

export const GET = asyncHandler(
  withSingleResourceApiHandler(
    async (context, params) => {
      // Additional slug length validation
      if (params.slug && params.slug.length > 200) {
        throw createValidationError('Category slug parameter is too long', 'slug');
      }
      
      return await getCategoryBySlug(params.slug);
    },
    'book_categories',
    'Category'
  )
);
