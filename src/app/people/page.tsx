'use client';

import { Suspense } from 'react';
import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

interface Person {
  id: number;
  name: string;
  slug: string;
  bio: string | null;
  profile_image_url: string | null;
  social_links: any;
  types: string[];
}

interface PeopleResponse {
  people: Person[];
  pagination: {
    totalCount: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}

// Helper function to validate profile image URL
const hasValidProfileImage = (person: Person): boolean => {
  return person.profile_image_url !== null && 
         person.profile_image_url !== undefined && 
         person.profile_image_url.trim() !== '';
};

export default function PeoplePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PeoplePageContent />
    </Suspense>
  );
}

function PeoplePageContent() {
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const observer = useRef<IntersectionObserver>();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Intersection Observer callback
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
      const url = selectedType 
        ? `/api/people?page=${nextPage}&pageSize=20&type=${encodeURIComponent(selectedType)}`
        : `/api/people?page=${nextPage}&pageSize=20`;
      
      console.log('Loading more people with URL:', url);
      
      const response = await fetch(url);
      const data: PeopleResponse = await response.json();
      
      if (response.ok) {
        // Filter out people without valid profile images (safety net)
        const validPeople = data.people.filter(hasValidProfileImage);
        setPeople(prev => [...prev, ...validPeople]);
        setCurrentPage(nextPage);
        setHasMore(nextPage < data.pagination.totalPages);
      } else {
        setError('Failed to fetch more people');
      }
    } catch (err) {
      setError('An error occurred while fetching more people');
    } finally {
      setLoadingMore(false);
    }
  };

  const fetchPeople = async () => {
    try {
      setLoading(true);
      const url = selectedType 
        ? `/api/people?page=1&pageSize=20&type=${encodeURIComponent(selectedType)}`
        : '/api/people?page=1&pageSize=20';
      
      console.log('Fetching people with URL:', url);
      
      const response = await fetch(url);
      const data: PeopleResponse = await response.json();
      
      if (response.ok) {
        // Filter out people without valid profile images (safety net)
        const validPeople = data.people.filter(hasValidProfileImage);
        console.log('Initial people set:', validPeople.length, 'with type:', selectedType);
        setPeople(validPeople);
        setCurrentPage(1);
        setHasMore(data.pagination.totalPages > 1);
      } else {
        setError('Failed to fetch people');
      }
    } catch (err) {
      setError('An error occurred while fetching people');
    } finally {
      setLoading(false);
    }
  };

  // useEffect that responds to URL changes
  useEffect(() => {
    const type = searchParams.get('type');
    console.log('URL changed - type parameter:', type);
    setSelectedType(type);
    
    // Fetch data based on current URL
    const fetchData = async () => {
      const url = type 
        ? `/api/people?page=1&pageSize=20&type=${encodeURIComponent(type)}`
        : '/api/people?page=1&pageSize=20';
      
      console.log('Fetching data for URL change:', url);
      
      try {
        setLoading(true);
        const response = await fetch(url);
        const data: PeopleResponse = await response.json();
        
        if (response.ok) {
          const validPeople = data.people.filter(hasValidProfileImage);
          console.log('URL change - people loaded:', validPeople.length, 'with type:', type);
          setPeople(validPeople);
          setCurrentPage(1);
          setHasMore(data.pagination.totalPages > 1);
        } else {
          setError('Failed to fetch people');
        }
      } catch (err) {
        setError('An error occurred while fetching people');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [searchParams]); // This will run whenever searchParams changes

  const clearFilter = async () => {
    console.log('Clearing filter');
    setSelectedType(null);
    setPeople([]);
    setCurrentPage(1);
    setHasMore(true);
    setLoading(true);
    
    // Navigate to clean URL
    router.push('/people');
    
    // Fetch data without type filter
    try {
      const response = await fetch('/api/people?page=1&pageSize=20');
      const data: PeopleResponse = await response.json();
      
      if (response.ok) {
        const validPeople = data.people.filter(hasValidProfileImage);
        console.log('Cleared filter - people loaded:', validPeople.length);
        setPeople(validPeople);
        setHasMore(data.pagination.totalPages > 1);
      } else {
        setError('Failed to fetch people');
      }
    } catch (err) {
      setError('An error occurred while fetching people');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow p-6">
                  <div className="h-32 bg-gray-200 rounded mb-4"></div>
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
            onClick={fetchPeople}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (people.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">People</h1>
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No people with profile images found.</p>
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {selectedType ? `People - ${selectedType}` : 'All People'}
          </h1>
          {selectedType && (
            <div className="flex items-center gap-2 mb-4">
              <span className="text-gray-600">Filtered by:</span>
              <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                {selectedType}
              </span>
              <button
                onClick={clearFilter}
                className="text-blue-600 hover:text-blue-800 text-sm underline"
              >
                Clear filter
              </button>
            </div>
          )}
          <p className="text-gray-600">
            Discover recommendations from influential leaders and thinkers
          </p>
        </div>

        {/* People Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {people.map((person, index) => (
            <div
              key={person.id}
              ref={index === people.length - 1 ? lastPersonRef : null}
              className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow duration-200"
            >
              {/* Profile Image */}
              <div className="mb-4">
                <Link href={`/person/${person.slug.replace(/^\/person\//, '')}`}>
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
                  href={`/person/${person.slug.replace(/^\/person\//, '')}`}
                  className="hover:text-blue-600 transition-colors"
                >
                  {person.name}
                </Link>
              </h3>
              
              {person.types.length > 0 && (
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
          ))}
        </div>
        
        {/* Loading More Indicator */}
        {loadingMore && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading more people...</p>
          </div>
        )}
      </div>
    </div>
  );
}