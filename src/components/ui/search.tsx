'use client';

import { useState, useEffect, useRef } from 'react';
import { Search as SearchIcon, BookOpen, User, X } from 'lucide-react';
import Link from 'next/link';
import { useSearchCache } from '@/hooks/useSearchCache';

interface SearchResult {
  id: number;
  displayName: string;
  url: string;
  type: 'book' | 'person';
}

interface SearchProps {
  placeholder?: string;
  className?: string;
  onResultClick?: () => void;
}

export function Search({ placeholder = "Search for books or people", className = "", onResultClick }: SearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const { data: cacheData, loading: cacheLoading, error: cacheError } = useSearchCache();

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.trim().length >= 2 && cacheData) {
        performLocalSearch(query, cacheData);
      } else {
        setResults([]);
        setShowResults(false);
      }
    }, 150);

    return () => clearTimeout(timeoutId);
  }, [query, cacheData]);

  // Close results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
        setSelectedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const performLocalSearch = (searchQuery: string, data: any) => {
    const lowerQuery = searchQuery.toLowerCase();
    const results: SearchResult[] = [];

    console.log('=== SEARCH DEBUG ===');
    console.log('Search query:', searchQuery);
    console.log('Full data object:', data);
    console.log('Data.books:', data?.books);
    console.log('Data.people:', data?.people);
    console.log('Books count:', data?.books?.length);
    console.log('People count:', data?.people?.length);

    if (!data?.books || !data?.people) {
      console.error('Missing books or people data!');
      return;
    }

    // Search books
    const bookMatches = data.books
      .filter((book: any) => {
        console.log('Checking book:', book);
        return book.title.toLowerCase().includes(lowerQuery);
      })
      .slice(0, 5)
      .map((book: any) => {
        console.log('Processing book for result:', book);
        console.log('Book slug:', book.slug);
        console.log('Book slug type:', typeof book.slug);
        console.log('Book slug value:', JSON.stringify(book.slug));
        
        // Handle case where slug might contain full path
        const cleanSlug = book.slug?.replace(/^\/book\//, '') || book.slug;
        const url = `/book/${cleanSlug}`;
        console.log('Generated book URL:', url);
        
        return {
          id: book.id,
          displayName: book.title,
          url,
          type: 'book' as const
        };
      });

    // Search people
    const peopleMatches = data.people
      .filter((person: any) => {
        console.log('Checking person:', person);
        return person.name.toLowerCase().includes(lowerQuery);
      })
      .slice(0, 5)
      .map((person: any) => {
        console.log('Processing person for result:', person);
        console.log('Person slug:', person.slug);
        console.log('Person slug type:', typeof person.slug);
        console.log('Person slug value:', JSON.stringify(person.slug));
        
        // Handle case where slug might contain full path
        const cleanSlug = person.slug?.replace(/^\/person\//, '') || person.slug;
        const url = `/person/${cleanSlug}`;
        console.log('Generated person URL:', url);
        
        return {
          id: person.id,
          displayName: person.name,
          url,
          type: 'person' as const
        };
      });

    console.log('Book matches:', bookMatches);
    console.log('People matches:', peopleMatches);
    
    results.push(...bookMatches, ...peopleMatches);
    console.log('Final results:', results);
    console.log('=== END SEARCH DEBUG ===');
    
    setResults(results);
    setShowResults(results.length > 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => 
        prev < results.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
    } else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault();
      const selectedResult = results[selectedIndex];
      if (selectedResult) {
        window.location.href = selectedResult.url; // This will now use the correct slug-based URL
        onResultClick?.();
      }
    } else if (e.key === 'Escape') {
      setShowResults(false);
      setSelectedIndex(-1);
      inputRef.current?.blur();
    }
  };

  const handleResultClick = (result: SearchResult) => {
    setShowResults(false);
    setQuery('');
    setSelectedIndex(-1);
    onResultClick?.();
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setShowResults(false);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      <div className="relative pl-3.5 lg:pl-0">
        <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => query.trim().length >= 2 && results.length > 0 && setShowResults(true)}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2 rounded-full outline-none text-base placeholder-gray-400"
          style={{
            fontSize: '16px',
            lineHeight: '1.5',
            minWidth: '300px', // Force minimum width
          }}
          disabled={cacheLoading}
        />
        {query && (
          <button
            onClick={clearSearch}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Loading indicator - Hidden */}
      {/* {cacheLoading && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Loading search data...</span>
          </div>
        </div>
      )} */}

      {/* Cache error */}
      {cacheError && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-red-200 rounded-lg shadow-lg p-4 z-[9999]">
          <div className="text-center text-red-600">
            Search temporarily unavailable
          </div>
        </div>
      )}

      {/* Search results */}
      {showResults && !cacheLoading && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-96 overflow-y-auto z-[9999]">
          {results.map((result, index) => (
            <Link
              key={`${result.type}-${result.id}`}
              href={result.url}
              onClick={() => handleResultClick(result)}
              className={`block px-4 py-3 hover:bg-gray-50 transition-colors ${
                index === selectedIndex ? 'bg-blue-50 border-l-4 border-blue-500' : ''
              }`}
            >
              <div className="flex items-center space-x-3">
                {/* Icon */}
                <div className="flex-shrink-0">
                  {result.type === 'book' ? (
                    <BookOpen className="h-5 w-5 text-blue-600" />
                  ) : (
                    <User className="h-5 w-5 text-green-600" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">
                    {result.displayName}
                  </div>
                  <div className="text-xs text-gray-500 capitalize">
                    {result.type}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* No results */}
      {showResults && !cacheLoading && query.trim().length >= 2 && results.length === 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4 z-[9999]">
          <div className="text-center text-gray-500">
            No results found for "{query}"
          </div>
        </div>
      )}
    </div>
  );
}
