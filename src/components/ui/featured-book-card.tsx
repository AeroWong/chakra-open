import Link from 'next/link';

interface FeaturedBookCardProps {
  book: {
    id: number;
    title: string;
    slug: string;
    description: string | null;
    cover_image_url: string | null;
    recommendation_count: number;
  };
  rank: number;
  className?: string;
}

export default function FeaturedBookCard({ 
  book, 
  rank,
  className = ''
}: FeaturedBookCardProps) {
  const cleanSlug = book.slug.replace(/^\/book\//, '');

  return (
    <div className={`bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-200 ${className}`}>
      <Link href={`/book/${cleanSlug}`}>
        <div className="p-6">
          {/* Rank Badge */}
          <div className="flex justify-between items-start mb-4">
            <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-semibold rounded-full">
              #{rank}
            </span>
            <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-semibold rounded-full">
              {book.recommendation_count} recommendation{book.recommendation_count !== 1 ? 's' : ''}
            </span>
          </div>
          
          {/* Book Cover */}
          <div className="mb-4">
            {book.cover_image_url ? (
              <img
                src={book.cover_image_url}
                alt={book.title}
                className="w-full aspect-[2/3] object-cover rounded-lg"
              />
            ) : (
              <div className="w-full aspect-[2/3] bg-gray-200 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto mb-3 text-gray-400">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        strokeWidth={1.5} 
                        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" 
                      />
                    </svg>
                  </div>
                  <span className="text-gray-500 text-sm">No cover</span>
                </div>
              </div>
            )}
          </div>
          
          {/* Book Title */}
          <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
            {book.title}
          </h3>
          
          {/* Description */}
          {book.description && (
            <p className="text-gray-600 text-sm line-clamp-3">
              {book.description}
            </p>
          )}
        </div>
      </Link>
    </div>
  );
}
