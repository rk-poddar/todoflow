import { useContext } from 'react';
import { SearchContext } from '../context/search-context.tsx';

/**
 * Hook for accessing the search functionality
 * This is separated from the context to satisfy React Fast Refresh requirements
 */
export function useSearch() {
  const context = useContext(SearchContext);
  
  if (context === undefined) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  
  return context;
} 