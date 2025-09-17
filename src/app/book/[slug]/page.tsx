'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import type { BookWithDetails, BookRecommendation } from '@/types/api';
import ShareButton from '@/components/ui/share-button';

interface BookPageProps {
  params: { slug: string };
}

export default function BookPage({ params }: BookPageProps) {
  const [book, setBook] = useState<BookWithDetails | null>(null);
  const [recommendations, setRecommendations] = useState<BookRecommendation[]>([]);
  const [totalRecommendations, setTotalRecommendations] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const observer = useRef<IntersectionObserver>();

  const loadBook = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/book/${params.slug}`);
      if (!response.ok) {
        throw new Error('Failed to fetch book');
      }
      const bookData = await response.json();
      setBook(bookData);
    } catch (error) {
      console.error('Error loading book:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRecommendations = async (page: number = 1, append: boolean = false) => {
    try {
      setLoadingMore(true);
      const response = await fetch(`/api/book/${params.slug}/recommendations?page=${page}&pageSize=12`);
      if (!response.ok) {
        throw new Error('Failed to fetch recommendations');
      }
      const data = await response.json();
      
      if (append) {
        setRecommendations(prev => [...prev, ...data.recommendations]);
      } else {
        setRecommendations(data.recommendations);
      }
      
      setTotalRecommendations(data.pagination.totalCount);
      setCurrentPage(data.pagination.currentPage);
      setHasMore(data.pagination.currentPage < data.pagination.totalPages);
    } catch (error) {
      console.error('Error loading recommendations:', error);
    } finally {
      setLoadingMore(false);
    }
  };

  const lastRecommendationRef = useCallback((node: HTMLDivElement) => {
    if (loading || loadingMore) return;
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        loadRecommendations(currentPage + 1, true);
      }
    });
    
    if (node) observer.current.observe(node);
  }, [loading, loadingMore, hasMore, currentPage]);

  useEffect(() => {
    loadBook();
    loadRecommendations();
  }, [params.slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Book Header Skeleton - Two Column Layout */}
          <div className="bg-white rounded-lg shadow p-8 mb-8 animate-pulse">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column - Book Card Skeleton */}
              <div className="flex flex-col items-center">
                {/* Author Name Skeleton */}
                <div className="mb-4">
                  <div className="h-6 bg-gray-200 rounded w-48"></div>
                </div>
                
                {/* Book Cover Skeleton */}
                <div className="w-64 h-96 bg-gray-200 rounded-lg shadow-md mb-4"></div>
              </div>

              {/* Right Column - Book Details Skeleton */}
              <div className="flex flex-col justify-start">
                {/* Book Title Skeleton */}
                <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
                
                {/* Category Tags Skeleton */}
                <div className="flex flex-wrap gap-2 mb-6">
                  <div className="h-6 w-20 bg-gray-200 rounded-full"></div>
                  <div className="h-6 w-24 bg-gray-200 rounded-full"></div>
                  <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
                </div>
                
                {/* Book Description Skeleton */}
                <div className="mb-6 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-full"></div>
                  <div className="h-4 bg-gray-200 rounded w-full"></div>
                  <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                  <div className="h-4 bg-gray-200 rounded w-4/6"></div>
                  <div className="h-4 bg-gray-200 rounded w-full"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
                
                {/* Action Buttons Skeleton */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="h-12 bg-gray-200 rounded-lg w-40"></div>
                  <div className="h-12 bg-gray-200 rounded-lg w-32"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations Section Skeleton */}
          <div className="bg-white rounded-lg shadow p-8 animate-pulse">
            {/* Section Header Skeleton */}
            <div className="flex justify-between items-center mb-6">
              <div className="h-8 bg-gray-200 rounded w-64"></div>
            </div>

            {/* Recommendations Grid Skeleton */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, index) => (
                <div
                  key={index}
                  className="bg-white border border-gray-200 rounded-lg p-6"
                >
                  {/* Person Info Skeleton */}
                  <div className="flex items-center mb-4">
                    {/* Profile Image Skeleton */}
                    <div className="w-12 h-12 bg-gray-200 rounded-full mr-3"></div>
                    
                    <div className="flex-1">
                      {/* Person Name Skeleton */}
                      <div className="h-5 bg-gray-200 rounded w-32 mb-1"></div>
                      {/* Person Types Skeleton */}
                      <div className="h-4 bg-gray-200 rounded w-24"></div>
                    </div>
                  </div>
                  
                  {/* Recommendation Excerpt Skeleton */}
                  <div className="space-y-2 mb-4">
                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  </div>
                  
                  {/* Source Link Skeleton */}
                  <div className="h-4 bg-gray-200 rounded w-20"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Book Not Found</h1>
          <p className="text-gray-600">The book you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Book Header - Two Column Layout like the image */}
        <div className="bg-white rounded-lg shadow p-8 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column - Book Card */}
            <div className="flex flex-col items-center">            
              {/* Author Name */}
              <div className="mb-4">
                <p className="text-lg font-semibold text-gray-900">
                  {book.authors.length > 0 ? book.authors.map(author => author.name).join(', ') : 'Unknown Author'}
                </p>
              </div>
              
              {/* Book Cover */}
              <div className="mb-4">
                {book.cover_image_url ? (
                  <img
                    src={book.cover_image_url}
                    alt={book.title}
                    className="w-64 h-96 object-contain rounded-lg shadow-md"
                  />
                ) : (
                  <div className="w-64 h-96 bg-gray-200 rounded-lg shadow-md flex items-center justify-center">
                    <span className="text-gray-500">No cover</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column - Book Description */}
            <div className="flex flex-col justify-start">
              {/* Book Title */}
              <h1 className="text-2xl font-bold text-gray-900 mb-4">{book.title}</h1>
              
              {/* Category Tags - Make them clickable */}
              {book.categories.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {book.categories.map(category => (
                    <Link
                      key={category.id}
                      href={`/category/${category.slug.replace(/^\/book-categories\//, '')}`}
                      className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full hover:bg-blue-200 transition-colors cursor-pointer"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              )}
              
              {/* Book Description */}
              {book.description && (
                <div className="mb-6">
                  <p className="text-gray-700 leading-relaxed text-base">
                    {book.description}
                  </p>
                </div>
              )}
              
              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                {book.bookstore_url && (
                  <a
                    href={book.bookstore_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-all duration-300 shadow-sm hover:shadow-md"
                  >
                    Buy on Amazon
                    <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                )}
                
                <ShareButton title="book" />
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations Section */}
        <div className="bg-white rounded-lg shadow p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Recommended by {totalRecommendations} people
            </h2>
          </div>

          {recommendations.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {recommendations.map((recommendation, index) => (
                <div
                  key={recommendation.id}
                  ref={index === recommendations.length - 1 ? lastRecommendationRef : null}
                  className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  {/* Person Info */}
                  <div className="flex items-center mb-4">
                    {recommendation.person.profile_image_url ? (
                      <img
                        src={recommendation.person.profile_image_url}
                        alt={recommendation.person.name}
                        className="w-12 h-12 rounded-full mr-3 object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-200 rounded-full mr-3 flex items-center justify-center">
                        <span className="text-gray-500 text-sm">
                          {recommendation.person.name.charAt(0)}
                        </span>
                      </div>
                    )}
                    
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        <a
                          href={`/person/${recommendation.person.slug.replace(/^\/person\//, '')}`}
                          className="hover:text-blue-600 transition-colors"
                        >
                          {recommendation.person.name}
                        </a>
                      </h3>
                      {recommendation.person.types.length > 0 && (
                        <p className="text-sm text-gray-600">{recommendation.person.types.join(', ')}</p>
                      )}
                    </div>
                  </div>

                  {/* Excerpt */}
                  {recommendation.excerpt && (
                    <div className="mb-3">
                      {recommendation.source_url ? (
                        <a
                          href={recommendation.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-gray-700 italic hover:text-blue-600 transition-colors block"
                        >
                          "{recommendation.excerpt.replace(/^"|"$/g, '')}"
                        </a>
                      ) : (
                        <p className="text-sm text-gray-700 italic">
                          "{recommendation.excerpt.replace(/^"|"$/g, '')}"
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 text-center py-8">No recommendations yet.</p>
          )}

          {/* Loading More Indicator */}
          {loadingMore && (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading more recommendations...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}