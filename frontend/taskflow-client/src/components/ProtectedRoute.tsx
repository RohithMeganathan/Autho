import { useEffect, useRef } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAppAuth } from '../auth/AppAuthContext';
import { isAuthRedirectCallback } from '../auth/authRedirect';
import { useCustomLogin } from '../config/appConfig';
import { LoadingSpinner } from './LoadingSpinner';

export function ProtectedRoute() {
  const { isAuthenticated, isLoading, loginWithUniversalLogin } = useAppAuth();
  const redirectStarted = useRef(false);

  useEffect(() => {
    if (useCustomLogin) {
      return;
    }
    if (
      isLoading ||
      isAuthenticated ||
      isAuthRedirectCallback() ||
      redirectStarted.current
    ) {
      return;
    }
    redirectStarted.current = true;
    loginWithUniversalLogin();
  }, [isLoading, isAuthenticated, loginWithUniversalLogin]);

  if (isLoading || isAuthRedirectCallback()) {
    return <LoadingSpinner message="Checking authentication..." />;
  }

  if (!isAuthenticated) {
    if (useCustomLogin) {
      return <Navigate to="/login" replace />;
    }
    return <LoadingSpinner message="Redirecting to Auth0 sign in..." />;
  }

  return <Outlet />;
}
