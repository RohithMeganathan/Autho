import { useMemo } from 'react';
import { useAppAuth } from '../auth/AppAuthContext';
import { auth0Config, getRolesFromTokenPayload } from '../config/auth';

export function useRoles() {
  const { user, isAuthenticated } = useAppAuth();

  const roles: string[] = useMemo(() => {
    if (!isAuthenticated || !user) {
      return [];
    }

    const fromClaim =
      (user[auth0Config.rolesClaim] as string[] | undefined) ??
      (user[auth0Config.legacyRolesClaim] as string[] | undefined);

    if (fromClaim?.length) {
      return fromClaim;
    }

    return getRolesFromTokenPayload(user as Record<string, unknown>);
  }, [isAuthenticated, user]);

  const isAdmin = roles.some((r) => r.toLowerCase() === 'admin');
  const isUser = roles.some((r) => r.toLowerCase() === 'user') || isAdmin;

  return { roles, isAdmin, isUser };
}
