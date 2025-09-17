import Link from 'next/link';

interface Person {
  id: number;
  name: string;
  slug: string;
  bio: string | null;
  profile_image_url: string | null;
  social_links: any;
  types: string[];
  recommendation_count?: number;
}

interface PersonCardProps {
  person: Person;
  variant?: 'compact' | 'detailed';
  showRecommendationCount?: boolean;
  className?: string;
}

export default function PersonCard({ 
  person, 
  variant = 'compact', 
  showRecommendationCount = false,
  className = ''
}: PersonCardProps) {
  const cleanSlug = person.slug.replace(/^\/person\//, '');

  if (variant === 'detailed') {
    return (
      <div className={`bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow duration-200 ${className}`}>
        {/* Profile Image */}
        <div className="mb-4">
          <Link href={`/person/${cleanSlug}`}>
            {person.profile_image_url ? (
              <img
                src={person.profile_image_url}
                alt={person.name}
                className="w-full aspect-square object-cover rounded hover:opacity-90 transition-opacity duration-200 cursor-pointer"
              />
            ) : (
              <div className="w-full aspect-square bg-gray-200 rounded flex items-center justify-center">
                <span className="text-gray-500 text-2xl font-semibold">
                  {person.name.charAt(0)}
                </span>
              </div>
            )}
          </Link>
        </div>
        
        {/* Person Info */}
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          <Link
            href={`/person/${cleanSlug}`}
            className="hover:text-blue-600 transition-colors"
          >
            {person.name}
          </Link>
        </h3>
        
        {person.types && person.types.length > 0 && (
          <p className="text-sm text-gray-600 mb-2">
            {person.types.join(', ')}
          </p>
        )}
        
        {person.bio && (
          <p className="text-gray-600 text-sm line-clamp-3">
            {person.bio}
          </p>
        )}
      </div>
    );
  }

  // Compact variant (default)
  return (
    <div className={`bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 ${className}`}>
      <Link href={`/person/${cleanSlug}`}>
        <div className="p-6">
          {/* Profile Image */}
          <div className="mb-4">
            {person.profile_image_url ? (
              <img
                src={person.profile_image_url}
                alt={person.name}
                className="w-16 h-16 mx-auto rounded-full object-cover"
              />
            ) : (
              <div className="w-16 h-16 mx-auto bg-gray-200 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            )}
          </div>
          
          {/* Person Name */}
          <h3 className="text-lg font-semibold text-gray-900 mb-2 text-center">
            {person.name}
          </h3>
          
          {/* Person Types */}
          {person.types && person.types.length > 0 && (
            <div className="flex flex-wrap gap-1 justify-center mb-3">
              {person.types.slice(0, 2).map((type, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                >
                  {type}
                </span>
              ))}
              {person.types.length > 2 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                  +{person.types.length - 2}
                </span>
              )}
            </div>
          )}
          
          {/* Recommendation Count */}
          {showRecommendationCount && person.recommendation_count !== undefined && (
            <div className="text-center">
              <span className="text-sm text-gray-500">
                {person.recommendation_count} book{person.recommendation_count !== 1 ? 's' : ''} recommended
              </span>
            </div>
          )}
        </div>
      </Link>
    </div>
  );
}
