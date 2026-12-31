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
      invalidatesTags: ['Auth'],
    }),
    signOut: builder.mutation({
      query: () => ({ url: ENDPOINTS.auth.signOut, method: 'POST' }),
      invalidatesTags: ['Auth'],
    }),
  }),
});

export const { useGetMeQuery, useSignInMutation, useSignOutMutation } = authApi;
