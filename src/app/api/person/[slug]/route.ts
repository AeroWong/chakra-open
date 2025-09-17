import { getPersonBySlug } from '../../../../queries/people';
import { asyncHandler, createValidationError } from '@/lib/error-handler';
import { withSingleResourceApiHandler } from '@/lib/api-utils';

export const GET = asyncHandler(
  withSingleResourceApiHandler(
    async (context, params) => {
      // Additional slug length validation
      if (params.slug && params.slug.length > 200) {
        throw createValidationError('Person slug parameter is too long', 'slug');
      }
      
      return await getPersonBySlug(params.slug);
    },
    'people',
    'Person'
  )
);
