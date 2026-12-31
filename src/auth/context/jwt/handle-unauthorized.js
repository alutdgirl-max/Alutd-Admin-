import { paths } from 'src/routes/paths';

import { clearAdminAccessToken } from './token';

// ----------------------------------------------------------------------

let isRedirectingToLogin = false;

export function handleUnauthorizedRedirect() {
  if (typeof window === 'undefined') {
    return;
  }

  clearAdminAccessToken();

  const signInPath = paths.auth.jwt.signIn;
  const { pathname, search } = window.location;

  if (pathname.startsWith(signInPath) || isRedirectingToLogin) {
    return;
  }

  isRedirectingToLogin = true;

  const returnTo = `${pathname}${search}`;
  const query = returnTo && returnTo !== '/' ? `?returnTo=${encodeURIComponent(returnTo)}` : '';

  window.location.assign(`${signInPath}${query}`);
}
