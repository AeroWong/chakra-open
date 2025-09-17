import { getAllBookCategories } from '@/queries/books';
import { asyncHandler } from '@/lib/error-handler';
import { withSimpleApiHandler } from '@/lib/api-utils';

export const GET = asyncHandler(
  withSimpleApiHandler(
    async (context) => {
      return await getAllBookCategories();
    },
    'book_categories'
  )
); 