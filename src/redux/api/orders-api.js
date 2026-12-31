import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------

export const ordersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listOrders: builder.query({
      query: ({
        sort,
        pageNumber,
        pageSize,
        search,
        status,
        paymentStatus,
        createdAtFrom,
        createdAtTo,
      } = {}) => ({
        url: ENDPOINTS.admin.orders.list,
        params: {
          sort,
          'page[number]': pageNumber,
          'page[size]': pageSize,
          'filter[search]': search || undefined,
          'filter[status]': status && status !== 'all' ? status : undefined,
          'filter[paymentStatus]':
            paymentStatus && paymentStatus !== 'all' ? paymentStatus : undefined,
          'filter[createdAtFrom]': createdAtFrom || undefined,
          'filter[createdAtTo]': createdAtTo || undefined,
        },
      }),
      transformResponse: (response) => ({
        orders: response?.data?.orders ?? [],
        pagination: response?.data?.pagination ?? null,
        statusCounts: response?.data?.statusCounts ?? null,
        paymentStatusCounts: response?.data?.paymentStatusCounts ?? null,
      }),
      providesTags: ['Order'],
    }),
    getOrder: builder.query({
      query: (id) => ({
        url: ENDPOINTS.admin.orders.get(id),
      }),
      transformResponse: (response) => response?.data?.order ?? response?.data ?? null,
      providesTags: (result, error, id) => [{ type: 'Order', id }],
    }),
    getOrderStats: builder.query({
      query: () => ({
        url: ENDPOINTS.admin.orders.stats,
      }),
      transformResponse: (response) => response?.data?.stats ?? response?.data ?? null,
      providesTags: ['Order'],
    }),
    updateOrderStatus: builder.mutation({
      query: ({ id, ...body }) => ({
        url: ENDPOINTS.admin.orders.updateStatus(id),
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result, error, { id }) => ['Order', { type: 'Order', id }],
    }),
  }),
});

export const {
  useListOrdersQuery,
  useGetOrderQuery,
  useGetOrderStatsQuery,
  useUpdateOrderStatusMutation,
} = ordersApi;
