import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listUsers: builder.query({
      query: ({ sort, pageNumber, pageSize, search, roles, status, include = 'roles' } = {}) => ({
        url: ENDPOINTS.admin.users.list,
        params: {
          include,
          sort,
          'page[number]': pageNumber,
          'page[size]': pageSize,
          'filter[search]': search || undefined,
          'filter[role]': roles?.length ? roles.join(',') : undefined,
          'filter[status]': status && status !== 'all' ? status : undefined,
        },
      }),
      transformResponse: (response) => ({
        users: response?.data?.users ?? [],
        pagination: response?.data?.pagination ?? null,
        statusCounts: response?.data?.statusCounts ?? null,
      }),
      providesTags: ['User'],
    }),
    getUser: builder.query({
      query: (id) => ({
        url: ENDPOINTS.admin.users.get(id),
        params: { include: 'roles' },
      }),
      transformResponse: (response) => response?.data?.user ?? null,
      providesTags: (result, error, id) => [{ type: 'User', id }],
    }),
    createUser: builder.mutation({
      query: (body) => ({
        url: ENDPOINTS.admin.users.create,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['User'],
    }),
    updateUser: builder.mutation({
      query: ({ id, ...body }) => ({
        url: ENDPOINTS.admin.users.update(id),
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result, error, { id }) => ['User', 'Auth', { type: 'User', id }],
    }),
    updateUserStatus: builder.mutation({
      query: ({ id, isActive }) => ({
        url: ENDPOINTS.admin.users.updateStatus(id),
        method: 'PATCH',
        body: { isActive },
      }),
      invalidatesTags: (result, error, { id }) => ['User', { type: 'User', id }],
    }),
    updateUserPassword: builder.mutation({
      query: ({ id, password }) => ({
        url: ENDPOINTS.admin.users.updatePassword(id),
        method: 'PATCH',
        body: { password },
      }),
    }),
  }),
});

export const {
  useListUsersQuery,
  useGetUserQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useUpdateUserStatusMutation,
  useUpdateUserPasswordMutation,
} = usersApi;
