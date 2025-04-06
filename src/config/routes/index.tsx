import { Loading } from "@/components/ui/loading";
import { SignedIn, SignedOut, SignIn, SignUp } from "@clerk/clerk-react";
import React, { Suspense } from "react";
import { RouteObject } from "react-router-dom";
import { RouteErrorBoundary } from "../../components/error/ErrorBoundary";
import { AuthLayout } from "../../components/layout/AuthLayout";
import { Layout } from "../../components/layout/Layout";
import { ProtectedRoute } from "../../components/routes/ProtectedRoute";
import { PublicRoute } from "../../components/routes/PublicRoute";

// Lazy load all pages
const ForgotPassword = React.lazy(() => import("../../pages/auth/ForgotPassword"));
const TaskDetails = React.lazy(() => import("../../pages/tasks/TaskDetails"));
const Tasks = React.lazy(() => import("../../pages/tasks/Tasks"));
const TasksToday = React.lazy(() => import("../../pages/tasks/TasksToday"));
const Collaboration = React.lazy(() => import("../../pages/projects/Collaboration"));
const Projects = React.lazy(() => import("../../pages/projects/Projects"));
const Analytics = React.lazy(() => import("../../pages/features/Analytics"));
const BackupRestore = React.lazy(() => import("../../pages/features/BackupRestore"));
const Calendar = React.lazy(() => import("../../pages/features/Calendar"));
const Help = React.lazy(() => import("../../pages/features/Help"));
const Notifications = React.lazy(() => import("../../pages/features/Notifications"));
const Settings = React.lazy(() => import("../../pages/features/Settings"));
const VoicePage = React.lazy(() => import("../../pages/features/VoicePage"));
const NotFound = React.lazy(() => import("../../pages/error/NotFound"));
const Landing = React.lazy(() => import("../../pages/Landing"));
const Index = React.lazy(() => import("../../pages/Index"));

// Define route types for better type safety
type AppRoute = RouteObject & {
  path: string;
  element: React.ReactNode;
};

const withSuspense = (Component: React.LazyExoticComponent<React.ComponentType>) => (
  <Suspense fallback={<Loading />}>
    <Component />
  </Suspense>
);

// Auth Routes
const authRoutes: AppRoute[] = [
  {
    path: "/sign-in",
    element: (
      <PublicRoute>
        <AuthLayout>
          <SignIn />
        </AuthLayout>
      </PublicRoute>
    ),
  },
  {
    path: "/sign-up",
    element: (
      <PublicRoute>
        <AuthLayout>
          <SignUp />
        </AuthLayout>
      </PublicRoute>
    ),
  },
  {
    path: "/reset-password",
    element: (
      <PublicRoute>
        <AuthLayout>
          {withSuspense(ForgotPassword)}
        </AuthLayout>
      </PublicRoute>
    ),
  },
];

// Task Management Routes
const taskRoutes: AppRoute[] = [
  {
    path: "/tasks",
    element: (
      <ProtectedRoute>
        <Layout>
          {withSuspense(Tasks)}
        </Layout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/tasks/today",
    element: (
      <ProtectedRoute>
        <Layout>
          {withSuspense(TasksToday)}
        </Layout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/tasks/:taskId",
    element: (
      <ProtectedRoute>
        <Layout>
          {withSuspense(TaskDetails)}
        </Layout>
      </ProtectedRoute>
    ),
  },
];

// Project Management Routes
const projectRoutes: AppRoute[] = [
  {
    path: "/projects",
    element: (
      <ProtectedRoute>
        <Layout>
          {withSuspense(Projects)}
        </Layout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/team",
    element: (
      <ProtectedRoute>
        <Layout>
          {withSuspense(Collaboration)}
        </Layout>
      </ProtectedRoute>
    ),
  },
];

// Feature Routes
const featureRoutes: AppRoute[] = [
  {
    path: "/calendar",
    element: (
      <ProtectedRoute>
        <Layout>
          {withSuspense(Calendar)}
        </Layout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/analytics",
    element: (
      <ProtectedRoute>
        <Layout>
          {withSuspense(Analytics)}
        </Layout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/settings",
    element: (
      <ProtectedRoute>
        <Layout>
          {withSuspense(Settings)}
        </Layout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/help",
    element: (
      <ProtectedRoute>
        <Layout>
          {withSuspense(Help)}
        </Layout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/backup",
    element: (
      <ProtectedRoute>
        <Layout>
          {withSuspense(BackupRestore)}
        </Layout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/notifications",
    element: (
      <ProtectedRoute>
        <Layout>
          {withSuspense(Notifications)}
        </Layout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/voice-assistant",
    element: (
      <ProtectedRoute>
        <Layout>
          {withSuspense(VoicePage)}
        </Layout>
      </ProtectedRoute>
    ),
  },
];

// Combine all routes
export const routes: AppRoute[] = [
  {
    path: "/",
    element: (
      <>
        <SignedIn>
          <ProtectedRoute>
            <Layout>
              {withSuspense(Index)}
            </Layout>
          </ProtectedRoute>
        </SignedIn>
        <SignedOut>
          {withSuspense(Landing)}
        </SignedOut>
      </>
    ),
    errorElement: <RouteErrorBoundary />,
  },
  ...authRoutes,
  ...taskRoutes,
  ...projectRoutes,
  ...featureRoutes,
  {
    path: "*",
    element: (
      <>
        <SignedIn>
          <ProtectedRoute>
            {withSuspense(NotFound)}
          </ProtectedRoute>
        </SignedIn>
        <SignedOut>
          {withSuspense(NotFound)}
        </SignedOut>
      </>
    ),
    errorElement: <RouteErrorBoundary />,
  },
]; 