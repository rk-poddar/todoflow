import { ClerkProvider } from "@clerk/clerk-react";
import { dark } from '@clerk/themes';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Suspense } from "react";
import { BrowserRouter } from "react-router-dom";
import LogoDark from "./assets/logo-dark.svg";
import LogoLight from "./assets/logo-light.svg";
import { ErrorBoundary } from "./components/error/ErrorBoundary";
import { AppRoutes } from "./components/routes/AppRoutes";
import { Loading } from "./components/ui/loading";
import { Toaster as Sonner } from "./components/ui/sonner";
import { Toaster } from "./components/ui/toaster";
import { TooltipProvider } from "./components/ui/tooltip";
import { AppProvider, useApp } from "./context/AppContext";
import SearchProvider from "./context/SearchProvider";
import { cn } from "./lib/utils";

// Initialize QueryClient outside component to prevent recreation
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 0
    },
  },
});

const ClerkProviderWithTheme = ({ children }: { children: React.ReactNode }) => {
  const { theme } = useApp();
  const isDarkMode = theme === 'dark';

  return (
    <ClerkProvider 
      appearance={{
        baseTheme: isDarkMode ? dark : undefined,
        variables: {
          colorBackground: isDarkMode ? "#0e1729" : "#ffffff",
          colorInputBackground: isDarkMode ? "#0e1729" : "#ffffff",
          colorPrimary: isDarkMode ? "#ffffff" : "#0e1729",
        },
        elements: {
          footer: "hidden",
          header: cn("flex items-center justify-between"),
          logoBox: cn("w-10 h-10 rounded-full flex items-center justify-center",{
            "bg-white": isDarkMode,
            "bg-[#0e1729]": !isDarkMode
          })
        },
        layout: {
          socialButtonsPlacement: 'top',
          socialButtonsVariant: 'blockButton',
          animations: true,
          logoImageUrl: isDarkMode ? LogoDark : LogoLight,
        }
      }} 
      publishableKey={import.meta.env.VITE_CLERK_PUBLISHABLE_KEY}
    >
      {children}
    </ClerkProvider>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<Loading />}>
        <AppProvider>
          <ClerkProviderWithTheme>
            <QueryClientProvider client={queryClient}>
              <SearchProvider>
                <TooltipProvider>
                  <ErrorBoundary>
                    <AppRoutes />
                  </ErrorBoundary>
                  <Toaster />
                  <Sonner />
                </TooltipProvider>
              </SearchProvider>
            </QueryClientProvider>
          </ClerkProviderWithTheme>
        </AppProvider>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;
