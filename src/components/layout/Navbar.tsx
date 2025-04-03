import logoDark from '@/assets/logo-dark.svg';
import logoLight from '@/assets/logo-light.svg';
import { NotificationList } from '@/components/notifications/NotificationList';
import { GlobalSearch } from '@/components/search/global-search';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useApp } from '@/context/AppContext';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { SignOutButton, UserButton, useUser } from '@clerk/clerk-react';
import {
  HelpCircle,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
  User,
  UserPlus,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const { toggleSidebar, theme, toggleTheme } = useApp();
  const isMobile = useIsMobile();
  const { user } = useUser();
  const location = useLocation();
  
  // Check if current route is an auth page
  const isAuthPage = location.pathname.includes('/sign-in') || 
                    location.pathname.includes('/sign-up') || 
                    location.pathname.includes('/reset-password');

  return (
    <header className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 fixed top-0 left-0 right-0 z-30 w-full">
      <div className="flex h-16 items-center justify-between px-6 max-w-7xl mx-auto">
        {/* Left section: Logo and mobile menu */}
        <div className="flex items-center gap-2">
          {/* Only show hamburger menu if not on auth pages */}
          {!isAuthPage && (
            <div className="md:hidden">
              <Button size="icon" onClick={toggleSidebar}>
                <Menu className="h-5 w-5" fill='currentColor' />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </div>
          )}
          
          {/* Always show logo on auth pages, even on mobile */}
          <Link 
            to="/" 
            className={cn(
              "items-center gap-2",
              isAuthPage || !isMobile ? "flex" : "hidden md:flex"
            )}
          >
            <div className="size-10 rounded-full bg-primary flex items-center justify-center">
              <img src={theme === 'dark' ? logoDark : logoLight} alt="Logo" className="size-6" />
            </div>
            <span className="font-medium text-lg">TodoFlow</span>
            <span className="text-xs font-medium bg-[#0e1729] dark:bg-white text-white dark:text-[#0e1729] px-3 py-0.5 rounded-full">Beta</span>
          </Link>
        </div>
        
        {/* Right section: Search, Theme toggle, notifications, user menu */}
        <div className="flex items-center gap-4">
          {/* Search - visible on both mobile and desktop */}
          {user && (
            <div className="flex items-center relative">
              <GlobalSearch />
            </div>
          )}
          
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle theme"
              className="size-10 rounded-full"
              onClick={toggleTheme}
            >
              {theme === 'light' ? (
                <Moon className="h-6 w-6" />
              ) : (
                <Sun className="h-6 w-6" />
              )}
              <span className="sr-only">Toggle theme</span>
            </Button>
            
            {user && <NotificationList />}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-10 w-10 rounded-full"
                  aria-label="User menu"
                >
                  {user ? (
                    <UserButton afterSignOutUrl="/sign-in" />
                  ) : (
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        <User className="h-5 w-5" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {user ? user.fullName || user.username || 'My Account' : 'Sign in or sign up'}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user ? (
                        user.primaryEmailAddress?.emailAddress || 
                        (user.emailAddresses && user.emailAddresses.length > 0 ? 
                          user.emailAddresses[0].emailAddress : '')
                      ) : ''}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {user ? (
                  <>
                    <DropdownMenuItem asChild>
                      <Link to="/settings" className="flex items-center gap-2">
                        <Settings className="h-4 w-4" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/help" className="flex items-center gap-2">
                        <HelpCircle className="h-4 w-4" />
                        Help
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <SignOutButton>
                      <DropdownMenuItem className="flex items-center gap-2 text-red-600 focus:text-red-600">
                        <LogOut className="h-4 w-4" />
                        Sign out
                      </DropdownMenuItem>
                    </SignOutButton>
                  </>
                ) : (
                  <>
                    <DropdownMenuItem asChild>
                      <Link to="/sign-in" className="flex items-center gap-2">
                        <LogIn className="h-4 w-4" />
                        Sign in
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/sign-up" className="flex items-center gap-2">
                        <UserPlus className="h-4 w-4" />
                        Sign up
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
