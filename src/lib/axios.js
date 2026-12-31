import axios from 'axios';

import { CONFIG } from 'src/global-config';

import { getAdminAccessToken } from 'src/auth/context/jwt/token';
import { handleUnauthorizedRedirect } from 'src/auth/context/jwt/handle-unauthorized';

// ----------------------------------------------------------------------

const axiosInstance = axios.create({
  baseURL: CONFIG.serverUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use((config) => {
  const token = getAdminAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      handleUnauthorizedRedirect();
    }

    const message = error?.response?.data?.message || error?.message || 'Something went wrong!';
    const normalizedError = new Error(message);

    normalizedError.errors = error?.response?.data?.errors || null;
    normalizedError.responseData = error?.response?.data || null;

    console.error('Axios error:', message);
    return Promise.reject(normalizedError);
  }
);

export default axiosInstance;
// ----------------------------------------------------------------------

export const fetcher = async (args) => {
  try {
    const [url, config] = Array.isArray(args) ? args : [args, {}];

    const res = await axiosInstance.get(url, config);

    return res.data;
  } catch (error) {
    console.error('Fetcher failed:', error);
    throw error;
  }
};
