/** True while Auth0 is redirecting back with ?code= & ?state= */
export function isAuthRedirectCallback(): boolean {
  const params = new URLSearchParams(window.location.search);
  return params.has('code') && params.has('state');
}
