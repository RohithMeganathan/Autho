import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useMemo, type ReactNode } from 'react';
import { setAccessTokenGetter } from '../api/axiosClient';
import { auth0Config } from '../config/auth';
import { AppAuthProvider } from './AppAuthContext';
import { loginRedirectOptions } from './loginRedirect';

export function Auth0AppBridge({ children }: { children: ReactNode }) {
  const {
    isAuthenticated,
    isLoading,
    user,
    error,
    logout,
    getAccessTokenSilently,
    loginWithRedirect,
  } = useAuth0();

  useEffect(() => {
    if (isAuthenticated) {
      setAccessTokenGetter(() =>
        getAccessTokenSilently({
          authorizationParams: { audience: auth0Config.audience },
        })
      );
    }
  }, [getAccessTokenSilently, isAuthenticated]);

  const value = useMemo(
    () => ({
      isAuthenticated,
      isLoading,
      user: user ?? null,
      error,
      logout: () =>
        logout({ logoutParams: { returnTo: window.location.origin } }),
      getAccessToken: () =>
        getAccessTokenSilently({
          authorizationParams: { audience: auth0Config.audience },
        }),
      loginWithUniversalLogin: () => loginWithRedirect(loginRedirectOptions),
      loginWithCredentials: async () => {
        throw new Error('Use Universal Login mode for Auth0 hosted page.');
      },
    }),
    [
      isAuthenticated,
      isLoading,
      user,
      error,
      logout,
      getAccessTokenSilently,
      loginWithRedirect,
    ]
  );

  return <AppAuthProvider value={value}>{children}</AppAuthProvider>;
}
