import { SearchResult } from '@/services/search.service';
import { Task } from '@/store/taskStore';
import { createContext, useContext } from 'react';

export interface SearchContextType {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchResults: SearchResult<Task>;
  clearSearch: () => void;
  isSearching: boolean;
  isLoading: boolean;
  performSearch: (query: string) => Promise<void>;
}

// Create the context without a provider
export const SearchContext = createContext<SearchContextType | undefined>(undefined);

// Hook to use the search context
export const useSearch = () => {
  const context = useContext(SearchContext);
  if (context === undefined) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
}; 