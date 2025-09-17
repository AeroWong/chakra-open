'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import ShareButton from '@/components/ui/share-button';
import Link from 'next/link';

interface Person {
  id: number;
  name: string;
  slug: string;
  bio: string | null;
  profile_image_url: string | null;  // ✅ Updated to snake_case
  social_links: any;                 // ✅ Updated to snake_case
  types: string[];
}

interface BookRecommendation {
  id: number;
  book: {
    id: number;
    title: string;
    slug: string;
    description: string | null;
    cover_image_url: string | null;  // ✅ Updated to snake_case
    bookstore_url: string | null;    // ✅ Updated to snake_case
  };
  excerpt: string | null;
  source_url: string | null;         // ✅ Updated to snake_case
  authors: string[];
}

interface PersonRecommendationsResponse {
  recommendations: BookRecommendation[];
  pagination: {
    totalCount: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}

export default function PersonPage({ params }: { params: { slug: string } }) {
  const [person, setPerson] = useState<Person | null>(null);
  const [recommendations, setRecommendations] = useState<BookRecommendation[]>([]);
  const [totalRecommendations, setTotalRecommendations] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  
  // Intersection Observer refs
  const observer = useRef<IntersectionObserver>();
  const lastRecommendationRef = useRef<HTMLDivElement>(null);

  // URL decode the slug (convert %2Fperson%2F back to /person/)
  const decodedSlug = decodeURIComponent(params.slug);

  useEffect(() => {
    fetchPerson();
  }, [decodedSlug]);

  useEffect(() => {
    console.log('All recommendations:', recommendations);
    if (recommendations.length > 0) {
      console.log('First recommendation authors:', recommendations[0].authors);
      console.log('First recommendation book:', recommendations[0].book);
    }
  }, [recommendations]);

  // Add this useEffect back to see the current data
  useEffect(() => {
    console.log('🔍 Current recommendations data:', recommendations);
    if (recommendations.length > 0) {
      console.log(' First book authors:', recommendations[0].authors);
      console.log('📚 First book title:', recommendations[0].book.title);
    }
  }, [recommendations]);

  const fetchPerson = async () => {
    try {
      setLoading(true);
      const fullSlug = `/person/${params.slug}`;
      const response = await fetch(`/api/person/${encodeURIComponent(fullSlug)}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          setError('Person not found');
        } else {
          setError('Failed to load person');
        }
        return;
      }

      const data = await response.json();
      setPerson(data); // Changed from data.person to data
      
      // Fetch initial recommendations
      await fetchRecommendations(1);
    } catch (err) {
      setError('An error occurred while loading the person');
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendations = async (page: number) => {
    try {
      setLoadingMore(true);
      const fullSlug = `/person/${params.slug}`;
      const response = await fetch(
        `/api/person/${encodeURIComponent(fullSlug)}/recommendations?page=${page}&pageSize=12`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch recommendations');
      }

      const data: PersonRecommendationsResponse = await response.json();
      
      if (page === 1) {
        setRecommendations(data.recommendations);
        // Ensure totalCount is a number and set it
        const totalCount = Number(data.pagination.totalCount);
        setTotalRecommendations(totalCount);
        console.log('Total recommendations:', totalCount, typeof totalCount); // Debug log
      } else {
        setRecommendations(prev => [...prev, ...data.recommendations]);
      }
      
      setCurrentPage(page);
      setHasMore(page < data.pagination.totalPages);
    } catch (err) {
      setError('An error occurred while fetching recommendations');
    } finally {
      setLoadingMore(false);
    }
  };

  // Intersection Observer callback for infinite scroll
  const lastRecommendationRefCallback = useCallback((node: HTMLDivElement) => {
    if (loading || loadingMore) return;
    
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        fetchRecommendations(currentPage + 1);
      }
    });
    
    if (node) observer.current.observe(node);
  }, [loading, loadingMore, hasMore, currentPage]);

  // Helper function for pluralization
  const getRecommendationText = (count: number, name: string) => {
    const numCount = Number(count);
    if (numCount === 0) {
      return `No book recommendations from ${name}`;
    }
    const bookText = numCount === 1 ? 'book' : 'books';
    return `${numCount} ${bookText} recommended by ${name}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-8"></div>
            <div className="h-64 bg-gray-200 rounded mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow p-6">
                  <div className="h-48 bg-gray-200 rounded mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchPerson}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!person) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Person Not Found</h2>
          <p className="text-gray-600">The person you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Person Header */}
        <div className="bg-white rounded-lg shadow p-8 mb-8 relative">
          {/* Share Button */}
          <div className="absolute top-6 right-6">
            <ShareButton title="person" className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors duration-200" />
          </div>

          <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
            {/* Profile Image and Social Icons Container */}
            <div className="flex-shrink-0 flex flex-col items-center">
              {/* Profile Image */}
              <div className="mb-4">
                {person.profile_image_url ? (
                  <img
                    src={person.profile_image_url}
                    alt={person.name}
                    className="w-24 h-24 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center">
                    <span className="text-gray-500 text-2xl font-semibold">
                      {person.name.charAt(0)}
                    </span>
                  </div>
                )}
              </div>
              
              {/* Social Media Icons - Now under the profile image */}
              {person.social_links && (() => {
                try {
                  const socialLinks = typeof person.social_links === 'string' 
                    ? JSON.parse(person.social_links) 
                    : person.social_links;
                  
                  if (socialLinks && Object.keys(socialLinks).length > 0) {
                    return (
                      <div className="flex space-x-4">
                        {socialLinks.twitter && (
                          <a
                            href={socialLinks.twitter}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-600 hover:text-gray-900 transition-colors duration-200"
                            aria-label="Twitter"
                          >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                            </svg>
                          </a>
                        )}
                        
                        {socialLinks.instagram && (
                          <a
                            href={socialLinks.instagram}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-600 hover:text-gray-900 transition-colors duration-200"
                            aria-label="Instagram"
                          >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                            </svg>
                          </a>
                        )}
                        
                        {socialLinks.website && (
                          <a
                            href={socialLinks.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-600 hover:text-gray-900 transition-colors duration-200"
                            aria-label="Website"
                          >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.94-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
                            </svg>
                          </a>
                        )}
                      </div>
                    );
                  }
                } catch (error) {
                  console.error('Error parsing social_links:', error);
                }
                return null;
              })()}
            </div>
            
            {/* Person Info */}
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{person.name}</h1>
              {person.types.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {person.types.map((type, index) => (
                    <Link
                      key={index}
                      href={`/people?type=${encodeURIComponent(type)}`}
                      className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full hover:bg-blue-200 transition-colors duration-200 cursor-pointer"
                    >
                      {type}
                    </Link>
                  ))}
                </div>
              )}
              {person.bio && (
                <p className="text-gray-700 leading-relaxed">{person.bio}</p>
              )}
            </div>
          </div>
        </div>

        {/* Recommendations Section */}
        <div className="bg-white rounded-lg shadow p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            {getRecommendationText(totalRecommendations, person.name)}
          </h2>
          
          {recommendations.length === 0 ? (
            <div className="text-center py-12">
              <div className="max-w-md mx-auto">
                {/* Icon */}
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-gray-100 mb-6">
                  <svg className="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                
                {/* Message */}
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No book recommendations yet
                </h3>
                <p className="text-gray-500 mb-6">
                  {person.name} hasn't shared any book recommendations yet.
                </p>
                
                {/* Action Buttons */}
                <div className="space-y-3">
                  <Link 
                    href="/people" 
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    Browse Other People
                  </Link>
                  
                  <Link 
                    href="/books" 
                    className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 ml-3"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    Explore Books
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {recommendations.map((recommendation, index) => (
                <div
                  key={recommendation.id}
                  ref={index === recommendations.length - 1 ? lastRecommendationRefCallback : null}
                  className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow duration-200"
                >
                  {/* Book Cover */}
                  {recommendation.book.cover_image_url && (
                    <div className="mb-4">
                      <Link href={`/book/${recommendation.book.slug.replace(/^\/book\//, '')}`}>
                        <img
                          src={recommendation.book.cover_image_url}
                          alt={recommendation.book.title}
                          className="w-full aspect-[2/3] object-cover rounded hover:opacity-90 transition-opacity duration-200 cursor-pointer"
                        />
                      </Link>
                    </div>
                  )}
                  
                  {/* Book Info */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    <a
                      href={`/book/${recommendation.book.slug.replace(/^\/book\//, '')}`}
                      className="hover:text-blue-600 transition-colors"
                    >
                      {recommendation.book.title}
                    </a>
                  </h3>
                  
                  {/* Excerpt with source link */}
                  {recommendation.excerpt && (
                    <div className="mb-3">
                      <p className="text-gray-600 text-sm line-clamp-3 mb-2">
                        "{recommendation.excerpt}"
                      </p>
                      {recommendation.source_url && (
                        <a
                          href={recommendation.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:text-blue-800 underline inline-flex items-center gap-1"
                        >
                          View source
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </a>
                      )}
                    </div>
                  )}
                  
                  {recommendation.book.description && (
                    <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                      {recommendation.book.description}
                    </p>
                  )}
                  
                  {recommendation.authors.length > 0 && (
                    <p className="text-sm text-gray-500 mb-2">
                      by {recommendation.authors.join(', ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Loading More Indicator */}
        {loadingMore && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading more recommendations...</p>
          </div>
        )}
      </div>
    </div>
  );
}