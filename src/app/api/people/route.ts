import { NextRequest, NextResponse } from 'next/server';
import { getPeoplePaginated } from '../../../queries/people';
import { handleApiError, createValidationError, asyncHandler } from '@/lib/error-handler';
import { createRequestContext, getRequestDuration } from '@/lib/request-context';
import { logger } from '@/lib/logger';
import { withPaginatedApiHandler, parseOptionalParams } from '@/lib/api-utils';

export interface PeopleQueryParams {
  page?: string;
  pageSize?: string;
  search?: string;
  type?: string;
}

export const GET = asyncHandler(
  withPaginatedApiHandler(
    async (context, pagination, searchParams) => {
      // Parse optional search parameters
      const optionalParams = parseOptionalParams(searchParams, ['search', 'type']);
      
      // Get people data with consolidated pagination
      return await getPeoplePaginated({
        page: pagination.page,
        pageSize: pagination.pageSize,
        search: optionalParams.search,
        type: optionalParams.type,
      });
    },
    'people'
  )
);
