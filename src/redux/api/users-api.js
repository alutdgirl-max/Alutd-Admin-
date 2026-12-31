import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listUsers: builder.query({
      query: ({ sort, pageNumber, pageSize, search, roles, include = 'roles' } = {}) => ({
        url: ENDPOINTS.admin.users.list,
        params: {
          include,
          sort,
          'page[number]': pageNumber,
          'page[size]': pageSize,
          'filter[search]': search || undefined,
          'filter[role]': roles?.length ? roles.join(',') : undefined,
        },
      }),
      transformResponse: (response) => ({
        users: response?.data?.users ?? [],
        pagination: response?.data?.pagination ?? null,
      }),
      providesTags: ['User'],
    }),
  }),
});

export const { useListUsersQuery } = usersApi;
