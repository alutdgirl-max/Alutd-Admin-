import { setAdminAccessToken, clearAdminAccessToken } from 'src/auth/context/jwt/token';

import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMe: builder.query({
      query: () => ENDPOINTS.auth.me,
      transformResponse: (response) => response?.data?.user ?? null,
      providesTags: ['Auth'],
    }),
    signIn: builder.mutation({
      query: (credentials) => ({
        url: ENDPOINTS.auth.signIn,
        method: 'POST',
        body: credentials,
      }),
      transformResponse: (response) => response?.data ?? null,
      async onQueryStarted(_arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;

          // After login: store token so later requests send
          // Authorization: Bearer <accessToken>
          if (data?.accessToken) {
            setAdminAccessToken(data.accessToken);
          }
        } catch {
          clearAdminAccessToken();
        }
      },
      invalidatesTags: ['Auth'],
    }),
    signOut: builder.mutation({
      query: () => ({ url: ENDPOINTS.auth.signOut, method: 'POST' }),
      async onQueryStarted(_arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          clearAdminAccessToken();
        }
      },
      invalidatesTags: ['Auth'],
    }),
  }),
});

export const { useGetMeQuery, useSignInMutation, useSignOutMutation } = authApi;
