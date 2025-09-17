import { getBooksByCategory } from '@/queries/books';
import { asyncHandler, createValidationError } from '@/lib/error-handler';
import { withPaginatedResourceApiHandler } from '@/lib/api-utils';

export const GET = asyncHandler(
  withPaginatedResourceApiHandler(
    async (context, params, pagination, searchParams) => {
      // Additional slug length validation
      if (params.slug && params.slug.length > 200) {
        throw createValidationError('Category slug parameter is too long', 'slug');
      }
      
      // Get books by category with pagination
      return await getBooksByCategory(params.slug, pagination.page, pagination.pageSize);
    },
    'books',
    'Category'
  )
);
