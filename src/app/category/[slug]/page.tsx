'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import BookCard from '@/components/ui/book-card';
import type { BookWithRecommendationCount, CategoryInfo, CategoryBooksResponse } from '@/types/api';

export default function CategoryPage() {
  const params = useParams();
  const categorySlug = params.slug as string;
  
  const [category, setCategory] = useState<CategoryInfo | null>(null);
  const [books, setBooks] = useState<BookWithRecommendationCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const observer = useRef<IntersectionObserver>();

  // Intersection Observer callback
  const lastBookRef = useCallback((node: HTMLDivElement) => {
    if (loading || loadingMore) return;
    
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        loadMoreBooks();
      }
    });
    
    if (node) observer.current.observe(node);
  }, [loading, loadingMore, hasMore]);

  const loadMoreBooks = async () => {
    if (loadingMore || !hasMore) return;
    
    try {
      setLoadingMore(true);
      const nextPage = currentPage + 1;
      const response = await fetch(`/api/category/${categorySlug}?page=${nextPage}&pageSize=20`);
      const data: CategoryBooksResponse = await response.json();
      
      if (response.ok) {
        setBooks(prev => [...prev, ...data.books]);
        setCurrentPage(nextPage);
        setHasMore(nextPage < data.pagination.totalPages);
      } else {
        setError('Failed to fetch more books');
      }
    } catch (err) {
      setError('An error occurred while fetching more books');
    } finally {
      setLoadingMore(false);
    }
  };

  const fetchCategoryData = async () => {
    try {
      setLoading(true);
      
      // Fetch category info and books in parallel
      const [categoryRes, booksRes] = await Promise.all([
        fetch(`/api/category/${categorySlug}/info`),
        fetch(`/api/category/${categorySlug}?page=1&pageSize=20`)
      ]);

      const [categoryData, booksData] = await Promise.all([
        categoryRes.json(),
        booksRes.json()
      ]);

      if (categoryRes.ok) {
        setCategory(categoryData);
      } else {
        setError('Category not found');
        return;
      }

      if (booksRes.ok) {
        setBooks(booksData.books);
        setCurrentPage(1);
        setHasMore(booksData.pagination.totalPages > 1);
      } else {
        setError('Failed to fetch books');
      }
    } catch (err) {
      setError('An error occurred while fetching data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (categorySlug) {
      fetchCategoryData();
    }
  }, [categorySlug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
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
            onClick={fetchCategoryData}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Category Not Found</h2>
          <p className="text-gray-600 mb-4">The category you're looking for doesn't exist.</p>
          <Link href="/" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            {category.icon_url ? (
              <img
                src={category.icon_url}
                alt={category.name}
                className="w-12 h-12 mr-4 object-contain"
              />
            ) : (
              <div className="w-12 h-12 mr-4 bg-gray-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
            )}
            <h1 className="text-3xl font-bold text-gray-900">{category.name}</h1>
          </div>
          {/* Description removed - not available in current schema */}
        </div>
        
        {/* Books Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {books.map((book, index) => (
            <BookCard
              key={book.id}
              ref={index === books.length - 1 ? lastBookRef : null}
              book={book}
              showRecommendationCount={true}
            />
          ))}
        </div>
        
        {loadingMore && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading more books...</p>
          </div>
        )}
        
        {!hasMore && books.length > 0 && (
          <div className="text-center py-8">
            {/* Removed "You've reached the end of the list." message */}
          </div>
        )}
        
        {books.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No books found in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
}
