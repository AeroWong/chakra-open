'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { GridBeam } from '@/components/ui/grid-beam';
import PersonCard from '@/components/ui/person-card';
import FeaturedBookCard from '@/components/ui/featured-book-card';
import Link from 'next/link';

interface Book {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  cover_image_url: string | null;
  recommendation_count: number;
}

interface Category {
  id: number;
  name: string;
  slug: string;
  icon_url: string | null;
}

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

export default function HomePage() {
  const [topBooks, setTopBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const observer = useRef<IntersectionObserver>();

  // Fetch initial data
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        
        // Fetch all data in parallel
        const [topBooksRes, categoriesRes, peopleRes] = await Promise.all([
          fetch('/api/books?pageSize=3&sortBy=recommendations'),
          fetch('/api/categories'),
          fetch('/api/people?page=1&pageSize=12')
        ]);

        const [topBooksData, categoriesData, peopleData] = await Promise.all([
          topBooksRes.json(),
          categoriesRes.json(),
          peopleRes.json()
        ]);

        setTopBooks(topBooksData.books);
        setCategories(categoriesData);
        setPeople(peopleData.people);
        setCurrentPage(1);
        setHasMore(peopleData.pagination.totalPages > 1);
      } catch (error) {
        console.error('Error fetching initial data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // Intersection Observer callback for infinite scroll
  const lastPersonRef = useCallback((node: HTMLDivElement) => {
    if (loading || loadingMore) return;
    
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        loadMorePeople();
      }
    });
    
    if (node) observer.current.observe(node);
  }, [loading, loadingMore, hasMore]);

  const loadMorePeople = async () => {
    if (loadingMore || !hasMore) return;
    
    try {
      setLoadingMore(true);
      const nextPage = currentPage + 1;
      const response = await fetch(`/api/people?page=${nextPage}&pageSize=12`);
      const data = await response.json();
      
      if (response.ok) {
        setPeople(prev => [...prev, ...data.people]);
        setCurrentPage(nextPage);
        setHasMore(nextPage < data.pagination.totalPages);
      }
    } catch (error) {
      console.error('Error loading more people:', error);
    } finally {
      setLoadingMore(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Hero Section Skeleton */}
        <div className="w-full h-[400px] bg-grid-black/[0.07]">
          <div className="sm:pl-40 pt-28 pl-12 flex items-start justify-start">
            <div className="grid gap-2 animate-pulse">
              <div className="h-12 sm:h-16 bg-gray-200 rounded max-w-sm mb-4"></div>
              <div className="h-4 bg-gray-200 rounded max-w-lg mb-2"></div>
              <div className="h-4 bg-gray-200 rounded max-w-md"></div>
            </div>
          </div>
        </div>

        {/* Top Books Section Skeleton */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-8 animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-80 mx-auto mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-40 mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="bg-white rounded-lg shadow-lg p-6 animate-pulse">
                {/* Rank and Recommendation Badges */}
                <div className="flex justify-between items-start mb-4">
                  <div className="h-6 w-8 bg-gray-200 rounded-full"></div>
                  <div className="h-6 w-24 bg-gray-200 rounded-full"></div>
                </div>
                
                {/* Book Cover */}
                <div className="w-full aspect-[2/3] bg-gray-200 rounded-lg mb-4"></div>
                
                {/* Book Title */}
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                
                {/* Description */}
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-full"></div>
                  <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                  <div className="h-4 bg-gray-200 rounded w-4/6"></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Book Categories Section Skeleton */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-8 animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-64 mx-auto mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-48 mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {[...Array(12)].map((_, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md p-4 text-center animate-pulse">
                {/* Category Icon */}
                <div className="w-12 h-12 mx-auto bg-gray-200 rounded-lg mb-3"></div>
                
                {/* Category Name */}
                <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto"></div>
              </div>
            ))}
          </div>
        </div>

        {/* People Section Skeleton */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-8 animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-56 mx-auto mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-72 mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
                {/* Profile Image */}
                <div className="w-16 h-16 mx-auto bg-gray-200 rounded-full mb-4"></div>
                
                {/* Person Name */}
                <div className="h-5 bg-gray-200 rounded w-3/4 mx-auto mb-2"></div>
                
                {/* Person Types */}
                <div className="flex justify-center gap-1 mb-3">
                  <div className="h-5 w-16 bg-gray-200 rounded-full"></div>
                  <div className="h-5 w-20 bg-gray-200 rounded-full"></div>
                </div>
                
                {/* Recommendation Count */}
                <div className="h-4 bg-gray-200 rounded w-2/3 mx-auto"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="w-full h-[400px] bg-grid-black/[0.07]">
        <GridBeam className="sm:pl-40 pt-28 pl-12 flex items-start justify-start">
          <div className="grid gap-2">
            <h1 className="sm:text-5xl text-4xl font-bold max-w-sm">
              Discover Trusted Book Recommendations
            </h1>
            <p className="text-neutral-500 max-w-lg">
              Find your next great read based on what successful entrepreneurs, authors, and thought leaders actually recommend
            </p>
          </div>
        </GridBeam>
      </div>

      {/* Top Books Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Most Recommended Books</h2>
          <p className="text-gray-600">Read what they trust</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {topBooks.map((book, index) => (
            <FeaturedBookCard
              key={book.id}
              book={book}
              rank={index + 1}
            />
          ))}
        </div>
      </div>

      {/* Book Categories Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Browse by Category</h2>
          <p className="text-gray-600">Explore books by your interests</p>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {categories.map((category) => (
            <Link 
              key={category.id} 
              href={`/category/${category.slug.replace('/book-categories/', '')}`}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 p-4 text-center group"
            >
              {/* Category Icon */}
              <div className="mb-3">
                {category.icon_url ? (
                  <img
                    src={category.icon_url}
                    alt={category.name}
                    className="w-12 h-12 mx-auto object-contain"
                  />
                ) : (
                  <div className="w-12 h-12 mx-auto bg-gray-100 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                )}
              </div>
              
              {/* Category Name */}
              <h3 className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors duration-200">
                {category.name}
              </h3>
            </Link>
          ))}
        </div>
      </div>

      {/* People Section with Infinite Scroll */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured People</h2>
          <p className="text-gray-600">Discover recommendations from influential leaders</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {people.map((person, index) => (
            <div 
              key={person.id} 
              ref={index === people.length - 1 ? lastPersonRef : null}
            >
              <PersonCard 
                person={person} 
                variant="compact" 
                showRecommendationCount={true}
              />
            </div>
          ))}
        </div>
        
        {loadingMore && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading more people...</p>
          </div>
        )}
        
        {!hasMore && people.length > 0 && (
          <div className="text-center py-8">
            {/* Removed "You've reached the end of the list." message */}
          </div>
        )}
      </div>
    </div>
  )
}
