'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import BookCard from '@/components/ui/book-card';
import type { BookWithRecommendationCount, BooksListResponse } from '@/types/api';

export default function BooksPage() {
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
      const response = await fetch(`/api/books?page=${nextPage}&pageSize=20`);
      const data: BooksListResponse = await response.json();
      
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

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/books?page=1&pageSize=20');
      const data: BooksListResponse = await response.json();
      
      if (response.ok) {
        setBooks(data.books);
        setCurrentPage(1);
        setHasMore(data.pagination.totalPages > 1);
      } else {
        setError('Failed to fetch books');
      }
    } catch (err) {
      setError('An error occurred while fetching books');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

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
            onClick={fetchBooks}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Books</h1>
            <p className="text-gray-600">
              Open your chakras with a must-read
            </p>
          </div>
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No books found.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Books</h1>
          <p className="text-gray-600">
            Open your chakras with a must-read
          </p>
        </div>
        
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
      </div>
    </div>
  );
}