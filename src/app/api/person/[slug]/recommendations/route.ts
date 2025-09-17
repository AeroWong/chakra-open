import { getPersonBySlug, getPersonRecommendations } from '../../../../../queries/people';
import { asyncHandler, createValidationError } from '@/lib/error-handler';
import { withPaginatedResourceApiHandler } from '@/lib/api-utils';

export const GET = asyncHandler(
  withPaginatedResourceApiHandler(
    async (context, params, pagination, searchParams) => {
      // Additional slug length validation
      if (params.slug && params.slug.length > 200) {
        throw createValidationError('Person slug parameter is too long', 'slug');
      }
      
      // First, verify the person exists and get their ID
      const person = await getPersonBySlug(params.slug);
      if (!person) {
        throw new Error(`Person not found: ${params.slug}`);
      }

      // Get recommendations for this person with pagination
      return await getPersonRecommendations(person.id, {
        page: pagination.page,
        pageSize: pagination.pageSize,
      });
    },
    'book_recommendations',
    'Person'
  )
);
