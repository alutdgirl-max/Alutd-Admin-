import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { CONFIG } from 'src/global-config';

// ----------------------------------------------------------------------

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: CONFIG.serverUrl,
    credentials: 'include',
  }),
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
    'Dashboard',
  ],
  endpoints: () => ({}),
});
