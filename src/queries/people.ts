import { db } from '../../db/src/db';
import { people, people_types, people_type_mappings, book_recommendations, books } from '../../db/src/schema';
import { eq, desc, sql, and, like, isNotNull, ne, exists } from 'drizzle-orm';
import { book_authors } from '../../db/src/schema';
import type { BookWithRecommendationCount } from '../queries/books';

export interface PeopleQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  type?: string;
}

export interface PeopleResponse {
  people: Array<{
    id: number;
    name: string;
    slug: string;
    bio: string | null;
    profile_image_url: string | null;
    social_links: any;
    types: (string | null)[];
  }>;
  pagination: {
    totalCount: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}

export async function getPeoplePaginated(params: PeopleQueryParams = {}): Promise<PeopleResponse> {
  const { page = 1, pageSize = 20, search, type } = params;
  const offsetValue = (page - 1) * pageSize;
  
  if (type) {
    // Use a different approach for type filtering - join with the type tables
    
    // Build base conditions
    const baseConditions = [];
    baseConditions.push(isNotNull(people.profile_image_url));
    baseConditions.push(ne(people.profile_image_url, ''));
    baseConditions.push(
      exists(
        db.select()
          .from(book_recommendations)
          .where(eq(book_recommendations.person_id, people.id))
      )
    );
    
    if (search) {
      baseConditions.push(like(people.name, `%${search}%`));
    }
    
    // Get total count for type-filtered results
    const countQuery = db
      .select({ count: sql<number>`count(distinct ${people.id})` })
      .from(people)
      .leftJoin(people_type_mappings, eq(people.id, people_type_mappings.person_id))
      .leftJoin(people_types, eq(people_type_mappings.people_type_id, people_types.id))
      .where(
        and(
          ...baseConditions,
          eq(people_types.name, type)
        )
      );
    
    const [countResult] = await countQuery;
    const totalCount = countResult.count;
    
    // Get paginated people with type filtering
    const peopleQuery = db
      .select({
        id: people.id,
        name: people.name,
        slug: people.slug,
        bio: people.bio,
        profile_image_url: people.profile_image_url,
        social_links: people.social_links,
      })
      .from(people)
      .leftJoin(people_type_mappings, eq(people.id, people_type_mappings.person_id))
      .leftJoin(people_types, eq(people_type_mappings.people_type_id, people_types.id))
      .where(
        and(
          ...baseConditions,
          eq(people_types.name, type)
        )
      )
      .orderBy(desc(people.created_at), desc(people.id))
      .limit(pageSize)
      .offset(offsetValue);
    
    const peopleResults = await peopleQuery;
    
    // Remove duplicates by ID (in case there are any)
    const uniquePeople = peopleResults.filter((person, index, self) => 
      index === self.findIndex(p => p.id === person.id)
    );
    
    // Get types for each person separately
    const peopleWithTypes = await Promise.all(
      uniquePeople.map(async (person) => {
        const typesResult = await db
          .select({ typeName: people_types.name })
          .from(people_type_mappings)
          .leftJoin(people_types, eq(people_type_mappings.people_type_id, people_types.id))
          .where(eq(people_type_mappings.person_id, person.id));
        
        const types = typesResult.map(t => t.typeName).filter(Boolean);
        
        return {
          ...person,
          types,
        };
      })
    );
    
    return {
      people: peopleWithTypes,
      pagination: {
        totalCount,
        currentPage: page,
        totalPages: Math.ceil(totalCount / pageSize),
        pageSize,
      },
    };
  } else {
    // Original logic for non-type-filtered queries
    
    // Build where conditions
    const whereConditions = [];
    
    // Filter for people with valid profile images
    whereConditions.push(isNotNull(people.profile_image_url));
    whereConditions.push(ne(people.profile_image_url, ''));
    
    // Filter for people who have made book recommendations
    whereConditions.push(
      exists(
        db.select()
          .from(book_recommendations)
          .where(eq(book_recommendations.person_id, people.id))
      )
    );
    
    if (search) {
      whereConditions.push(like(people.name, `%${search}%`));
    }
    
    // Get total count with the same conditions
    const countQuery = db
      .select({ count: sql<number>`count(distinct ${people.id})` })
      .from(people)
      .where(and(...whereConditions));
    
    const [countResult] = await countQuery;
    const totalCount = countResult.count;
    
    // Get paginated people with proper ordering
    const peopleQuery = db
      .select({
        id: people.id,
        name: people.name,
        slug: people.slug,
        bio: people.bio,
        profile_image_url: people.profile_image_url,
        social_links: people.social_links,
      })
      .from(people)
      .where(and(...whereConditions))
      .orderBy(desc(people.created_at), desc(people.id))
      .limit(pageSize)
      .offset(offsetValue);
    
    const peopleResults = await peopleQuery;
    
    // Remove duplicates by ID (in case there are any)
    const uniquePeople = peopleResults.filter((person, index, self) => 
      index === self.findIndex(p => p.id === person.id)
    );
    
    // Get types for each person separately
    const peopleWithTypes = await Promise.all(
      uniquePeople.map(async (person) => {
        const typesResult = await db
          .select({ typeName: people_types.name })
          .from(people_type_mappings)
          .leftJoin(people_types, eq(people_type_mappings.people_type_id, people_types.id))
          .where(eq(people_type_mappings.person_id, person.id));
        
        const types = typesResult.map(t => t.typeName).filter(Boolean);
        
        return {
          ...person,
          types,
        };
      })
    );
    
    return {
      people: peopleWithTypes,
      pagination: {
        totalCount,
        currentPage: page,
        totalPages: Math.ceil(totalCount / pageSize),
        pageSize,
      },
    };
  }
}

export async function getPeopleTypes() {
  const result = await db
    .select()
    .from(people_types)
    .orderBy(people_types.name);
    
  return result;
}

export async function getPersonBySlug(slug: string) {
  const result = await db
    .select({
      id: people.id,
      name: people.name,
      slug: people.slug,
      bio: people.bio,
      profile_image_url: people.profile_image_url,
      social_links: people.social_links,
    })
    .from(people)
    .where(eq(people.slug, slug))
    .limit(1);
    
  if (!result[0]) {
    return null;
  }
  
  const person = result[0];
  
  // Get types for this person
  const typesResult = await db
    .select({ typeName: people_types.name })
    .from(people_type_mappings)
    .leftJoin(people_types, eq(people_type_mappings.people_type_id, people_types.id))
    .where(eq(people_type_mappings.person_id, person.id));
  
  const types = typesResult.map(t => t.typeName).filter(Boolean);
  
  return {
    ...person,
    types,
  };
} 

export interface PersonRecommendationsParams {
  page?: number;
  pageSize?: number;
}

export interface PersonRecommendationsResponse {
  recommendations: Array<{
    id: number;
    book: {
      id: number;
      title: string;
      slug: string;
      description: string | null;
      cover_image_url: string | null;
      bookstore_url: string | null;
    } | null;
    excerpt: string | null;
    source_url: string | null;
    created_at: Date;
  }>;
  pagination: {
    totalCount: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}

export async function getPersonRecommendations(
  personId: number, 
  params: PersonRecommendationsParams = {}
): Promise<PersonRecommendationsResponse> {
  const { page = 1, pageSize = 20 } = params;
  const offsetValue = (page - 1) * pageSize;
  
  // Get total count
  const countQuery = db
    .select({ count: sql<number>`count(*)` })
    .from(book_recommendations)
    .where(eq(book_recommendations.person_id, personId));
  
  const [countResult] = await countQuery;
  const totalCount = countResult.count;
  
  // Get paginated recommendations with book details
  const recommendationsQuery = db
    .select({
      id: book_recommendations.id,
      excerpt: book_recommendations.excerpt,
      source_url: book_recommendations.source_url,
      created_at: book_recommendations.created_at,
      book: {
        id: books.id,
        title: books.title,
        slug: books.slug,
        description: books.description,
        cover_image_url: books.cover_image_url,
        bookstore_url: books.bookstore_url,
      },
    })
    .from(book_recommendations)
    .leftJoin(books, eq(book_recommendations.book_id, books.id))
    .where(eq(book_recommendations.person_id, personId))
    .orderBy(desc(book_recommendations.created_at))
    .limit(pageSize)
    .offset(offsetValue);
  
  const recommendations = await recommendationsQuery;
  
  // Get authors for each book
  const recommendationsWithAuthors = await Promise.all(
    recommendations.map(async (recommendation) => {
      const authorsResult = await db
        .select({ 
          authorName: people.name,
          personId: people.id 
        })
        .from(book_authors)
        .leftJoin(people, eq(book_authors.person_id, people.id))
        .where(eq(book_authors.book_id, recommendation.book?.id || 0));
      
      // Deduplicate by person ID (more reliable than name)
      const uniqueAuthors = authorsResult.reduce((acc, current) => {
        const exists = acc.find(item => item.personId === current.personId);
        if (!exists) {
          acc.push(current);
        }
        return acc;
      }, [] as typeof authorsResult);
      
      const authors = uniqueAuthors.map(a => a.authorName).filter(Boolean);
      
      return {
        ...recommendation,
        authors,
      };
    })
  );
  
  // Before returning, filter out recommendations with null books:
  const validRecommendations = recommendationsWithAuthors.filter(rec => rec.book !== null);

  return {
    recommendations: validRecommendations,
    pagination: {
      totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / pageSize),
      pageSize,
    },
  };
} 

export async function getTotalPeopleCount(): Promise<number> {
  try {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(people);
    
    return result[0].count;
  } catch (error) {
    return 0;
  }
} 