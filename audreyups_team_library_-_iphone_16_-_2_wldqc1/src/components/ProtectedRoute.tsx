import React, { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface ProtectedRouteProps {
  children: ReactNode;
  requireVerification?: boolean;
  redirectTo?: string;
}

// Component for routes that require authentication
export function ProtectedRoute({ 
  children, 
  requireVerification = true, 
  redirectTo = '/sign-in' 
}: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#500000] flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!user) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Redirect to verification if verification is required but user is not verified
  if (requireVerification && !user.isVerified) {
    return <Navigate to="/verify-school-email" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

// Component for routes that should only be accessible when NOT authenticated
export function PublicRoute({ 
  children, 
  redirectTo = '/' 
}: { 
  children: ReactNode; 
  redirectTo?: string; 
}) {
  const { user, isLoading } = useAuth();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#500000] flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  // Redirect if already authenticated
  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
}

// Component for routes that require verification
export function VerifiedRoute({ 
  children, 
  redirectTo = '/verify-school-email' 
}: { 
  children: ReactNode; 
  redirectTo?: string; 
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#500000] flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/sign-in" replace />;
  }

  if (!user.isVerified) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
}

// Higher-order component for protecting routes
export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  options: {
    requireVerification?: boolean;
    redirectTo?: string;
  } = {}
) {
  return function AuthenticatedComponent(props: P) {
    return (
      <ProtectedRoute {...options}>
        <Component {...props} />
      </ProtectedRoute>
    );
  };
}

// Hook to check if user can access a route
export function useRouteAccess() {
  const { user, isLoading } = useAuth();

  return {
    isLoading,
    isAuthenticated: !!user,
    isVerified: user?.isVerified || false,
    canAccessProtected: !!user,
    canAccessVerified: !!(user && user.isVerified),
  };
}
