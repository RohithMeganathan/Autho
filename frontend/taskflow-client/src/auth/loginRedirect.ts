import type { RedirectLoginOptions } from '@auth0/auth0-react';
import { auth0Config } from '../config/auth';

export const loginRedirectOptions: RedirectLoginOptions = {
  authorizationParams: {
    redirect_uri: window.location.origin,
    audience: auth0Config.audience,
  },
  appState: { returnTo: '/' },
};
