import { JWT_STORAGE_KEY } from './constant';

// ----------------------------------------------------------------------

export function getAdminAccessToken() {
  if (typeof window === 'undefined') {
    return null;
  }

  return localStorage.getItem(JWT_STORAGE_KEY);
}

export function setAdminAccessToken(token) {
  if (typeof window === 'undefined') {
    return;
  }

  if (token) {
    localStorage.setItem(JWT_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(JWT_STORAGE_KEY);
  }
}

export function clearAdminAccessToken() {
  setAdminAccessToken(null);
}
