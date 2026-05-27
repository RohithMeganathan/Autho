import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/authApi';
import { setAccessTokenGetter } from '../api/axiosClient';
import { auth0Config, getRolesFromTokenPayload } from '../config/auth';
import { AppAuthProvider, type AppUser } from './AppAuthContext';
import { decodeJwtPayload } from './jwtUtils';
import {
  clearStoredAuth,
  loadStoredAuth,
  saveStoredAuth,
  type StoredAuth,
} from './customAuthStorage';

type JwtPayload = Record<string, unknown> & {
  name?: string;
  email?: string;
  sub?: string;
};

function toAppUser(payload: JwtPayload, stored?: StoredAuth['user']): AppUser {
  const roles = getRolesFromTokenPayload(payload);
  return {
    ...payload,
    name: payload.name ?? stored?.name,
    email: payload.email ?? stored?.email,
    sub: payload.sub ?? stored?.sub,
    [auth0Config.rolesClaim]: roles,
    [auth0Config.legacyRolesClaim]: roles,
  };
}

export function CustomAuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [session, setSession] = useState<StoredAuth | null>(() => loadStoredAuth());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | undefined>();

  const logout = useCallback(() => {
    clearStoredAuth();
    setSession(null);
    setAccessTokenGetter(async () => '');
    navigate('/login', { replace: true });
  }, [navigate]);

  const getAccessToken = useCallback(async () => {
    const current = loadStoredAuth();
    if (!current) {
      throw new Error('Not authenticated');
    }
    setSession(current);
    return current.accessToken;
  }, []);

  const loginWithCredentials = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    setError(undefined);
    try {
      const { data } = await authApi.login(email, password);
      const payload = decodeJwtPayload<JwtPayload>(data.accessToken);
      const auth: StoredAuth = {
        accessToken: data.accessToken,
        expiresAt: Date.now() + data.expiresIn * 1000,
        user: {
          name: typeof payload.name === 'string' ? payload.name : undefined,
          email: typeof payload.email === 'string' ? payload.email : email,
          sub: typeof payload.sub === 'string' ? payload.sub : undefined,
        },
      };
      saveStoredAuth(auth);
      setSession(auth);
      setAccessTokenGetter(async () => auth.accessToken);
      navigate('/', { replace: true });
    } catch {
      setError(new Error('Invalid email or password.'));
      throw new Error('Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  }, [navigate]);

  const loginWithUniversalLogin = useCallback(() => {
    // Not used in custom mode
  }, []);

  const user = useMemo(() => {
    if (!session) {
      return null;
    }
    try {
      const payload = decodeJwtPayload<JwtPayload>(session.accessToken);
      return toAppUser(payload, session.user);
    } catch {
      return null;
    }
  }, [session]);

  useEffect(() => {
    if (session) {
      setAccessTokenGetter(async () => session.accessToken);
    }
  }, [session]);

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(session),
      isLoading,
      user,
      error,
      logout,
      getAccessToken,
      loginWithUniversalLogin,
      loginWithCredentials,
    }),
    [
      session,
      isLoading,
      user,
      error,
      logout,
      getAccessToken,
      loginWithUniversalLogin,
      loginWithCredentials,
    ]
  );

  return <AppAuthProvider value={value}>{children}</AppAuthProvider>;
}
