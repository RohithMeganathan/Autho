/**
 * Auth0 Action: Add Roles to Token
 * Trigger: Login / Post Login
 *
 * Adds roles from Auth0 Authorization to the access token
 * under the custom claim: https://taskflowapp.com/roles
 */
exports.onExecutePostLogin = async (event, api) => {
  const namespace = 'https://taskflowapp.com/roles';

  if (event.authorization) {
    api.accessToken.setCustomClaim(namespace, event.authorization.roles);
    api.idToken.setCustomClaim(namespace, event.authorization.roles);
  }
};
