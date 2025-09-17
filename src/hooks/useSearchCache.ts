'use client';

import { useState, useEffect } from 'react';

interface CacheData {
  books: { id: number; title: string; slug: string }[];
  people: { id: number; name: string; slug: string }[];
  timestamp: string;
  version: string;
}

interface SearchCache {
  data: CacheData | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const CACHE_KEY = 'chakra-search-data-v1';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

export function useSearchCache(): SearchCache {
  const [data, setData] = useState<CacheData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFromCache = (): CacheData | null => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (!cached) return null;

      const parsed = JSON.parse(cached);
      
      // Check if cache is expired
      const cacheTime = new Date(parsed.timestamp).getTime();
      const now = new Date().getTime();
      
      if (now - cacheTime > CACHE_DURATION) {
        localStorage.removeItem(CACHE_KEY);
        return null;
      }

      return parsed;
    } catch (err) {
      console.error('Error loading cache:', err);
      localStorage.removeItem(CACHE_KEY);
      return null;
    }
  };

  const saveToCache = (cacheData: CacheData) => {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
    } catch (err) {
      console.error('Error saving cache:', err);
    }
  };

  const fetchCacheData = async (): Promise<CacheData> => {
    console.log('=== CACHE DEBUG ===');
    console.log('Fetching cache data...');
    
    const response = await fetch('/api/search/cache-data');
    console.log('Response status:', response.status);
    console.log('Response ok:', response.ok);
    
    if (!response.ok) {
      throw new Error('Failed to fetch cache data');
    }
    
    const data = await response.json();
    console.log('Raw cache data:', data);
    console.log('Books in cache:', data.books);
    console.log('People in cache:', data.people);
    console.log('Sample book:', data.books?.[0]);
    console.log('Sample person:', data.people?.[0]);
    console.log('=== END CACHE DEBUG ===');
    
    return data;
  };

  const refresh = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const cacheData = await fetchCacheData();
      setData(cacheData);
      saveToCache(cacheData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      console.error('Error refreshing cache:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Try to load from cache first
    const cachedData = loadFromCache();
    
    if (cachedData) {
      setData(cachedData);
    } else {
      // If no cache or expired, fetch fresh data
      refresh();
    }
  }, []);

  return { data, loading, error, refresh };
}
