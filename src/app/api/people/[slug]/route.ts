import { NextRequest, NextResponse } from 'next/server';
import { getPersonBySlug } from '@/queries/people';
import { handleApiError, createNotFoundError, createValidationError, asyncHandler } from '@/lib/error-handler';
import { createRequestContext, getRequestDuration } from '@/lib/request-context';
import { logger } from '@/lib/logger';
import { withSingleResourceApiHandler } from '@/lib/api-utils';

export const GET = asyncHandler(
  withSingleResourceApiHandler(
    async (context, params) => {
      return await getPersonBySlug(params.slug);
    },
    'people',
    'Person'
  )
);
