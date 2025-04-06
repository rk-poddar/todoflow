import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import PageTransition from "@/components/ui/PageTransition";
import { SignedIn, SignedOut } from "@clerk/clerk-react";
import { ArrowLeft, Home, Search, Settings } from "lucide-react";
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  const NotFoundContent = () => (
    <PageTransition>
      <div className="min-h-[80vh] relative flex flex-col items-center justify-center p-8">
        {/* Background Pattern */}
        <div className="absolute inset-0 -z-10">
          <div className="h-full w-full" 
            style={{ 
              backgroundImage: 'radial-gradient(circle at center, var(--primary) 0.5px, transparent 0.5px)', 
              backgroundSize: '24px 24px',
              opacity: 0.05
            }} 
          />
        </div>

        {/* Main Content */}
        <div className="max-w-md w-full space-y-8 text-center relative">
          {/* Error Message */}
          <div className="space-y-6">
            <div className="relative h-24">
              <h1 className="text-8xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary/80 to-primary/50 absolute inset-0 flex items-center justify-center">
                404
              </h1>
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold">Page not found</h2>
              <p className="text-muted-foreground">
                The page you're looking for doesn't exist or has been moved.
              </p>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-4">
              <Button variant="outline" asChild className="w-full">
                <Link to="/" className="flex items-center justify-center gap-2">
                  <Home className="w-4 h-4" />
                  Home
                </Link>
              </Button>
              <SignedIn>
                <Button variant="outline" asChild className="w-full">
                  <Link to="/tasks" className="flex items-center justify-center gap-2">
                    <Search className="w-4 h-4" />
                    Tasks
                  </Link>
                </Button>
              </SignedIn>
              <SignedOut>
                <Button variant="outline" asChild className="w-full">
                  <Link to="/sign-in" className="flex items-center justify-center gap-2">
                    <Search className="w-4 h-4" />
                    Sign In
                  </Link>
                </Button>
              </SignedOut>
            </div>
            <SignedIn>
              <Button variant="outline" asChild className="w-full">
                <Link to="/settings" className="flex items-center justify-center gap-2">
                  <Settings className="w-4 h-4" />
                  Settings
                </Link>
              </Button>
            </SignedIn>
          </div>

          {/* Back Button */}
          <div className="pt-4">
            <Button 
              variant="ghost" 
              size="sm" 
              asChild 
              className="text-muted-foreground hover:text-foreground"
            >
              <Link to="/" className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Go back
              </Link>
            </Button>
          </div>
        </div>

        {/* Simple Decorative Circle */}
        <div className="fixed inset-0 flex items-center justify-center overflow-hidden pointer-events-none">
          <div 
            className="border-2 rounded-full border-primary/5 transition-all duration-1000"
            style={{
              width: '80vmin',
              height: '80vmin',
              animation: 'spin 60s linear infinite'
            }}
          >
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary/5 via-transparent to-primary/5" />
          </div>
        </div>

        <style>
          {`
            @keyframes spin {
              from { transform: translate(-50%, -50%) rotate(0deg); }
              to { transform: translate(-50%, -50%) rotate(360deg); }
            }
          `}
        </style>
      </div>
    </PageTransition>
  );

  return (
    <>
      <SignedIn>
        <Layout>
          <NotFoundContent />
        </Layout>
      </SignedIn>
      <SignedOut>
        <NotFoundContent />
      </SignedOut>
    </>
  );
};

export default NotFound;
