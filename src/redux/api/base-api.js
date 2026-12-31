import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { CONFIG } from 'src/global-config';

import { getAdminAccessToken } from 'src/auth/context/jwt/token';
import { handleUnauthorizedRedirect } from 'src/auth/context/jwt/handle-unauthorized';

// ----------------------------------------------------------------------

const rawBaseQuery = fetchBaseQuery({
  baseUrl: CONFIG.serverUrl,
  prepareHeaders: (headers) => {
    const token = getAdminAccessToken();

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  },
});

const baseQueryWithAuth = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status === 401) {
    handleUnauthorizedRedirect();
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithAuth,
  tagTypes: [
    'Auth',
    'Category',
    'Subcategory',
    'Tag',
    'Attribute',
    'AttributeValue',
    'Brand',
    'FashionStyle',
    'User',
    'Role',
    'Configuration',
    'SellerProfile',
    'SellerProfileChangeRequest',
    'Product',
    'Order',
    'Notification',
    'Dashboard',
    'Payout',
  ],
  endpoints: () => ({}),
});
