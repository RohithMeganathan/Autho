function requireEnv(name: keyof ImportMetaEnv): string {
  const value = import.meta.env[name];
  if (!value) {
    throw new Error(
      `Missing ${name}. Copy frontend/taskflow-client/.env.example to .env and restart "npm run dev".`
    );
  }
  return value;
}

const audience = requireEnv('VITE_AUTH0_AUDIENCE');

export const auth0Config = {
  domain: requireEnv('VITE_AUTH0_DOMAIN'),
  clientId: requireEnv('VITE_AUTH0_CLIENT_ID'),
  audience,
  /** Auth0 RBAC: https://{audience}/roles */
  rolesClaim: `${audience.replace(/\/$/, '')}/roles`,
  legacyRolesClaim: 'https://taskflowapp.com/roles',
};

export const apiBaseUrl = requireEnv('VITE_API_URL');

export function getRolesFromTokenPayload(payload: Record<string, unknown>): string[] {
  const audienceRoles = payload[auth0Config.rolesClaim];
  const legacyRoles = payload[auth0Config.legacyRolesClaim];

  const fromAudience = normalizeRoles(audienceRoles);
  if (fromAudience.length > 0) {
    return fromAudience;
  }

  return normalizeRoles(legacyRoles);
}

function normalizeRoles(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((r): r is string => typeof r === 'string');
  }
  if (typeof value === 'string' && value) {
    return [value];
  }
  return [];
}