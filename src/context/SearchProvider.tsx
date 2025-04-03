import { SearchResult, SearchService } from '@/services/search.service';
import { Task } from '@/store/taskStore';
import { ReactNode, useCallback, useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { SearchContext, SearchContextType } from './search-context';

const DEBOUNCE_DELAY = 300; // 300ms delay

/**
 * Provider component for the search functionality
 */
export default function SearchProvider({ children }: { children: ReactNode }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [searchQuery, setSearchQueryState] = useState(initialQuery);
  const [searchResults, setSearchResults] = useState<SearchResult<Task>>({
    hits: [],
    estimatedTotalHits: 0,
    processingTimeMs: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const location = useLocation();

  // Update URL when search query changes
  useEffect(() => {
    if (searchQuery) {
      // Only update if we're actually changing something
      if (searchQuery !== searchParams.get('q')) {
        searchParams.set('q', searchQuery);
        setSearchParams(searchParams, { 
          replace: true // Use replace to avoid new history entries for each keystroke
        });
      }
    } else if (searchParams.has('q')) {
      // Remove search param if query is empty
      searchParams.delete('q');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchQuery, searchParams, setSearchParams]);

  // Update search state from URL when navigating
  useEffect(() => {
    const queryParam = searchParams.get('q');
    if (queryParam !== null && queryParam !== searchQuery) {
      setSearchQueryState(queryParam);
    }
  }, [location, searchParams, searchQuery]);

  const performSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults({
        hits: [],
        estimatedTotalHits: 0,
        processingTimeMs: 0,
      });
      return;
    }

    setIsLoading(true);
    try {
      console.log('Performing search with query:', query);
      const results = await SearchService.search<Task>('TASKS', query);
      console.log('Search results:', results);
      setSearchResults(results);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults({
        hits: [],
        estimatedTotalHits: 0,
        processingTimeMs: 0,
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    console.log('Search query changed:', searchQuery);
    const timer = setTimeout(() => {
      performSearch(searchQuery);
    }, DEBOUNCE_DELAY);

    return () => clearTimeout(timer);
  }, [searchQuery, performSearch]);

  // Wrapper for setSearchQuery that updates both state and URL
  const setSearchQuery = useCallback((query: string) => {
    setSearchQueryState(query);
  }, []);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
    setSearchResults({
      hits: [],
      estimatedTotalHits: 0,
      processingTimeMs: 0,
    });
  }, [setSearchQuery]);

  const value: SearchContextType = {
    searchQuery,
    setSearchQuery,
    searchResults,
    clearSearch,
    isSearching: searchQuery.length > 0,
    isLoading,
    performSearch,
  };

  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>;
} 