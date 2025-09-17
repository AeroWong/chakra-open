import { getPeopleTypes } from '../../../../queries/people';
import { asyncHandler } from '@/lib/error-handler';
import { withSimpleApiHandler } from '@/lib/api-utils';

export const GET = asyncHandler(
  withSimpleApiHandler(
    async (context) => {
      const types = await getPeopleTypes();
      
      // Transform the data
      const transformedTypes = types.map(type => ({
        id: type.id,
        name: type.name,
        slug: type.slug,
      }));
      
      return { types: transformedTypes };
    },
    'people_types'
  )
);
