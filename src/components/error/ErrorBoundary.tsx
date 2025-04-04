import { motion } from 'framer-motion';
import { AlertCircle, ArrowLeft, Home, RefreshCw } from 'lucide-react';
import React from 'react';
import { useNavigate, useRouteError } from 'react-router-dom';
import { Button } from '../ui/button';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

const ErrorContainer = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-screen relative overflow-hidden bg-gradient-to-b from-background via-background/95 to-background/90">
    <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:60px_60px]" />
    <div className="absolute h-full w-full">
      <div className="absolute top-1/4 -left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 -right-1/4 w-96 h-96 bg-destructive/10 rounded-full blur-3xl" />
    </div>
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="relative min-h-screen flex items-center justify-center p-4"
    >
      {children}
    </motion.div>
  </div>
);

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorContainer>
          <div className="w-full max-w-2xl mx-auto px-2 sm:px-4">
            <div className="flex flex-col items-center justify-center space-y-6 sm:space-y-8">
              <motion.div
                initial={{ scale: 0.5, y: 40 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ 
                  type: "spring",
                  stiffness: 260,
                  damping: 20 
                }}
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-destructive/20 rounded-full blur-3xl" />
                  <div className="relative h-16 w-16 sm:h-24 sm:w-24 bg-gradient-to-b from-destructive to-destructive/80 rounded-full flex items-center justify-center">
                    <AlertCircle className="h-8 w-8 sm:h-12 sm:w-12 text-background" />
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-center space-y-4"
              >
                <h1 className="text-2xl sm:text-4xl font-bold text-foreground">
                  Oops! Something went wrong
                </h1>
                <p className="text-base sm:text-xl text-muted-foreground">
                  {this.state.error?.message || "An unexpected error occurred"}
                </p>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex flex-col sm:flex-row gap-4 w-full max-w-md mt-8"
              >
                <Button 
                  variant="default" 
                  size="lg"
                  className="flex-1 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground py-3 px-4 sm:px-6"
                  onClick={() => window.location.reload()}
                >
                  <RefreshCw className="h-4 w-4 sm:h-5 sm:w-5 animate-spin-slow" />
                  Try Again
                </Button>
                
                <Button 
                  variant="outline" 
                  size="lg"
                  className="flex-1 gap-2 border-primary/20 hover:bg-primary/10 py-3 px-4 sm:px-6"
                  onClick={() => window.location.href = '/'}
                >
                  <Home className="h-4 w-4 sm:h-5 sm:w-5" />
                  Home
                </Button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="w-full flex justify-center"
              >
                <Button 
                  variant="ghost" 
                  className="gap-2 text-muted-foreground hover:text-foreground text-sm sm:text-base py-3 px-4 sm:px-6"
                  onClick={() => window.history.back()}
                >
                  <ArrowLeft className="h-3 w-3 sm:h-4 sm:w-4" />
                  Go Back
                </Button>
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-sm text-muted-foreground/60 max-w-md text-center"
              >
                If the problem persists, please contact our support team for assistance.
              </motion.p>
            </div>
          </div>
        </ErrorContainer>
      );
    }

    return this.props.children;
  }
}

export const RouteErrorBoundary = () => {
  const error = useRouteError() as Error;
  const navigate = useNavigate();

  return (
    <ErrorContainer>
      <div className="w-full max-w-2xl mx-auto px-2 sm:px-4">
        <div className="flex flex-col items-center justify-center space-y-6 sm:space-y-8">
          <motion.div
            initial={{ scale: 0.5, y: 40 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ 
              type: "spring",
              stiffness: 260,
              damping: 20 
            }}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-destructive/20 rounded-full blur-3xl" />
              <div className="relative h-16 w-16 sm:h-24 sm:w-24 bg-gradient-to-b from-destructive to-destructive/80 rounded-full flex items-center justify-center">
                <AlertCircle className="h-8 w-8 sm:h-12 sm:w-12 text-background" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-center space-y-4"
          >
            <h1 className="text-2xl sm:text-4xl font-bold text-foreground">
              Page Not Found
            </h1>
            <p className="text-base sm:text-xl text-muted-foreground">
              {error?.message || "The page you're looking for doesn't exist or has been moved."}
            </p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 w-full max-w-md mt-8"
          >
            <Button 
              variant="default"
              size="lg"
              className="flex-1 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground py-5 px-4 sm:px-6"
              onClick={() => navigate('/')}
            >
              <Home className="h-4 w-4 sm:h-5 sm:w-5" />
              Home
            </Button>
            
            <Button 
              variant="outline"
              size="lg"
              className="flex-1 gap-2 border-primary/20 hover:bg-primary/10 py-5 px-4 sm:px-6"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
              Go Back
            </Button>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-sm text-muted-foreground/60 max-w-md text-center"
          >
            If you believe this is a mistake, please contact our support team.
          </motion.p>
        </div>
      </div>
    </ErrorContainer>
  );
}; 