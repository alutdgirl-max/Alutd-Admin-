import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------

export const notificationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listAdminNotifications: builder.query({
      query: ({ pageNumber = 1, pageSize = 10 } = {}) => ({
        url: ENDPOINTS.admin.notifications.list,
        params: {
          'page[number]': pageNumber,
          'page[size]': pageSize,
        },
      }),
      transformResponse: (response) => ({
        notifications: response?.data?.notifications ?? [],
        pagination: response?.data?.pagination ?? null,
      }),
      providesTags: ['Notification'],
    }),
    getAdminNotificationCount: builder.query({
      query: () => ({
        url: ENDPOINTS.admin.notifications.count,
      }),
      transformResponse: (response) => response?.data?.count ?? response?.count ?? 0,
      providesTags: ['Notification'],
    }),
    markAdminNotificationRead: builder.mutation({
      query: (id) => ({
        url: ENDPOINTS.admin.notifications.read(id),
        method: 'PATCH',
      }),
      invalidatesTags: ['Notification'],
    }),
    markAllAdminNotificationsRead: builder.mutation({
      query: () => ({
        url: ENDPOINTS.admin.notifications.readAll,
        method: 'PATCH',
      }),
      transformResponse: (response) => ({
        updatedCount: response?.data?.updatedCount ?? response?.updatedCount ?? 0,
      }),
      invalidatesTags: ['Notification'],
    }),
    clearAllAdminNotifications: builder.mutation({
      query: () => ({
        url: ENDPOINTS.admin.notifications.clearAll,
        method: 'DELETE',
      }),
      transformResponse: (response) => ({
        deletedCount: response?.data?.deletedCount ?? response?.deletedCount ?? 0,
      }),
      invalidatesTags: ['Notification'],
    }),
  }),
});

export const {
  useListAdminNotificationsQuery,
  useGetAdminNotificationCountQuery,
  useMarkAdminNotificationReadMutation,
  useMarkAllAdminNotificationsReadMutation,
  useClearAllAdminNotificationsMutation,
} = notificationsApi;
