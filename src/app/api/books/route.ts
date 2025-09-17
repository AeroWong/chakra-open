import { NextRequest, NextResponse } from 'next/server';
import { getAllBooksWithRecommendationCount } from '@/queries/books';
import { createRequestContext, getRequestDuration } from '@/lib/request-context';
import { createValidationError, handleApiError, asyncHandler } from '@/lib/error-handler';
import { logger } from '@/lib/logger';
import { withPaginatedApiHandler, validateSortParam } from '@/lib/api-utils';

export const GET = asyncHandler(
  withPaginatedApiHandler(
    async (context, pagination, searchParams) => {
      // Parse and validate sort parameter
      const sortBy = validateSortParam(
        searchParams.get('sortBy'),
        ['recommendations', 'title', 'created_at'],
        'recommendations'
      ) as 'recommendations' | 'title' | 'created_at';
      
      // Get books with the consolidated pagination and sort
      return await getAllBooksWithRecommendationCount(
        pagination.page, 
        pagination.pageSize, 
        sortBy
      );
    },
    'books'
  )
);
