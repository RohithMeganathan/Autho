import { type FormEvent, useEffect, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAppAuth } from '../auth/AppAuthContext';
import { isAuthRedirectCallback } from '../auth/authRedirect';
import { useCustomLogin } from '../config/appConfig';
import { LoadingSpinner } from '../components/LoadingSpinner';

export function LoginPage() {
  const {
    isAuthenticated,
    isLoading,
    error,
    loginWithUniversalLogin,
    loginWithCredentials,
  } = useAppAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const redirectStarted = useRef(false);

  // Auth0 Universal Login mode — redirect to hosted page
  useEffect(() => {
    if (useCustomLogin) {
      return;
    }
    if (isLoading || isAuthenticated || isAuthRedirectCallback() || redirectStarted.current) {
      return;
    }
    redirectStarted.current = true;
    loginWithUniversalLogin();
  }, [isLoading, isAuthenticated, loginWithUniversalLogin]);

  if (isLoading || isAuthRedirectCallback()) {
    return <LoadingSpinner message="Completing sign in..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      await loginWithCredentials(email, password);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string; auth0Description?: string } } })
          ?.response?.data?.auth0Description ??
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Invalid email or password.';
      setFormError(msg);
    }
  };

  // Custom React login form
  if (useCustomLogin) {
    return (
      <div className="login-page">
        <div className="login-card">
          <div className="login-brand">
            <span className="brand-icon large">✓</span>
            <h1>TaskFlow Manager</h1>
            <p>Sign in with your email and password.</p>
          </div>

          {(formError || error) && (
            <p className="alert alert-error">{formError ?? error?.message}</p>
          )}

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-lg" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="login-hint">
            Passwords are verified by Auth0. TaskFlow does not store passwords.
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="login-page">
        <div className="login-card">
          <h1>Sign in failed</h1>
          <p className="alert alert-error">{error.message}</p>
          <button type="button" className="btn btn-primary" onClick={loginWithUniversalLogin}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  return <LoadingSpinner message="Redirecting to Auth0 sign in..." />;
}
