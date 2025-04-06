import { useIsMobile } from '@/hooks/use-mobile';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

// Keyboard shortcut for toggling sidebar
const SIDEBAR_KEYBOARD_SHORTCUT = 'b';

type AppContextType = {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

// Function to detect system theme preference
const getSystemTheme = (): 'light' | 'dark' => {
  if (typeof window !== 'undefined') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
};

// Load initial state from localStorage
const loadFromLocalStorage = () => {
  try {
    const storedSidebarOpen = localStorage.getItem('sidebarOpen');
    const storedTheme = localStorage.getItem('theme');
    
    return {
      sidebarOpen: storedSidebarOpen ? JSON.parse(storedSidebarOpen) : true,
      theme: (storedTheme as 'light' | 'dark') || getSystemTheme()
    };
  } catch (error) {
    console.error('Error loading from localStorage:', error);
    return {
      sidebarOpen: true,
      theme: getSystemTheme()
    };
  }
};

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const isMobile = useIsMobile();
  // Initialize state from localStorage
  const initialState = loadFromLocalStorage();
  const [sidebarOpen, setSidebarOpen] = useState(initialState.sidebarOpen);
  const [theme, setTheme] = useState<'light' | 'dark'>(initialState.theme);

  // Add keyboard shortcut handler
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key && 
        event.key.toLowerCase() === SIDEBAR_KEYBOARD_SHORTCUT && 
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault();
        toggleSidebar();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      // Only update theme if it hasn't been manually set
      const storedTheme = localStorage.getItem('theme');
      if (!storedTheme) {
        setTheme(e.matches ? 'dark' : 'light');
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Save sidebar state to localStorage when it changes
  useEffect(() => {
    if (!isMobile) {
      localStorage.setItem('sidebarOpen', JSON.stringify(sidebarOpen));
    }
  }, [sidebarOpen, isMobile]);

  // Handle responsive sidebar state when switching between mobile and desktop
  useEffect(() => {
    if (isMobile) {
      // On mobile, always start with sidebar closed
      setSidebarOpen(false);
    } else {
      // On desktop, restore previous state or default to open
      const previousState = localStorage.getItem('sidebarOpen');
      if (previousState) {
        try {
          const shouldBeOpen = JSON.parse(previousState);
          setSidebarOpen(shouldBeOpen);
        } catch (e) {
          setSidebarOpen(true);
        }
      } else {
        setSidebarOpen(true);
      }
    }
  }, [isMobile]);

  // Save theme to localStorage when it changes and update document class
  useEffect(() => {
    localStorage.setItem('theme', theme);
    
    // Use requestAnimationFrame to ensure DOM updates happen in one batch
    // This prevents flicker when switching themes
    requestAnimationFrame(() => {
      // Set data-theme attribute for CSS
      document.documentElement.setAttribute('data-theme', theme);
      
      // Update class for backward compatibility
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    });
  }, [theme]);

  // Memoize callbacks to prevent them from causing re-renders
  const toggleSidebar = useCallback(() => {
    setSidebarOpen(prev => {
      const newState = !prev;
      if (!isMobile) {
        localStorage.setItem('sidebarOpen', JSON.stringify(newState));
      }
      return newState;
    });
  }, [isMobile]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => {
      const newTheme = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', newTheme);
      return newTheme;
    });
  }, []);

  // Memoize the context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    sidebarOpen,
    toggleSidebar,
    setSidebarOpen,
    theme,
    toggleTheme,
  }), [sidebarOpen, toggleSidebar, setSidebarOpen, theme, toggleTheme]);

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

