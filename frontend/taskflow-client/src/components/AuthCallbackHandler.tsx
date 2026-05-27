import { useAuth0 } from '@auth0/auth0-react';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { isAuthRedirectCallback } from '../auth/authRedirect';
import { LoadingSpinner } from './LoadingSpinner';

type Props = {
  children: ReactNode;
};

/**
 * Prevents redirect to /login while Auth0 processes the callback URL (?code=&state=).
 * Without this, ProtectedRoute strips the query string and login flickers/loops.
 */
export function AuthCallbackHandler({ children }: Props) {
  const { isLoading, error, isAuthenticated } = useAuth0();
  const navigate = useNavigate();
  const handlingCallback = isAuthRedirectCallback();

  useEffect(() => {
    if (!isLoading && isAuthenticated && handlingCallback) {
      navigate('/', { replace: true });
    }
  }, [isLoading, isAuthenticated, handlingCallback, navigate]);

  if (handlingCallback && isLoading) {
    return <LoadingSpinner message="Completing sign in..." />;
  }

  if (error) {
    return (
      <div className="login-page">
        <div className="login-card">
          <h1>Sign in failed</h1>
          <p className="alert alert-error">{error.message}</p>
          <p className="login-hint">
            Auth0 must allow this exact URL (including <strong>http</strong> vs https):{' '}
            <code>{window.location.origin}</code>
            <br />
            In Auth0 SPA Settings, set Callback, Logout, and Web Origins to that value.
            Vite dev uses <code>http://localhost:5173</code> — not https.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/login', { replace: true })}
          >
            Back to login
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
