import { createContext, useContext, type ReactNode } from 'react';

export type AppUser = {
  name?: string;
  email?: string;
  sub?: string;
  [key: string]: unknown;
};

export type AppAuthContextValue = {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: AppUser | null | undefined;
  error?: Error;
  logout: () => void;
  getAccessToken: () => Promise<string>;
  loginWithUniversalLogin: () => void;
  loginWithCredentials: (email: string, password: string) => Promise<void>;
};

const AppAuthContext = createContext<AppAuthContextValue | null>(null);

export function AppAuthProvider({
  value,
  children,
}: {
  value: AppAuthContextValue;
  children: ReactNode;
}) {
  return <AppAuthContext.Provider value={value}>{children}</AppAuthContext.Provider>;
}

export function useAppAuth(): AppAuthContextValue {
  const ctx = useContext(AppAuthContext);
  if (!ctx) {
    throw new Error('useAppAuth must be used within an auth provider');
  }
  return ctx;
}
