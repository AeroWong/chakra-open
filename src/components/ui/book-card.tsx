import Link from 'next/link';
import { forwardRef } from 'react';

interface BookCardProps {
  book: {
    id: number;
    title: string;
    slug: string;
    description: string | null;
    cover_image_url: string | null;
    recommendation_count: number;
  };
  className?: string;
  showRecommendationCount?: boolean;
}

const BookCard = forwardRef<HTMLDivElement, BookCardProps>(({ 
  book, 
  className = '',
  showRecommendationCount = true
}, ref) => {
  const cleanSlug = book.slug.replace(/^\/book\//, '');

  return (
    <div
      ref={ref}
      className={`bg-white rounded-lg shadow hover:shadow-lg transition-shadow duration-200 cursor-pointer ${className}`}
    >
      <Link href={`/book/${cleanSlug}`}>
        <div className="p-6">
          {/* Book Cover */}
          <div className="mb-4">
            {book.cover_image_url ? (
              <img
                src={book.cover_image_url}
                alt={book.title}
                className="w-full aspect-[2/3] object-cover rounded"
              />
            ) : (
              <div className="w-full aspect-[2/3] bg-gray-200 rounded flex items-center justify-center">
                <div className="text-center">
                  <div className="w-8 h-8 mx-auto mb-2 text-gray-400">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        strokeWidth={2} 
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
          
          {/* Recommendation Count */}
          {showRecommendationCount && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">
                {book.recommendation_count} recommendation{book.recommendation_count !== 1 ? 's' : ''}
              </span>
              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                {book.recommendation_count}
              </span>
            </div>
          )}
        </div>
      </Link>
    </div>
  );
});

BookCard.displayName = 'BookCard';

export default BookCard;
