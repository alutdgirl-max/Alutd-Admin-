import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------

export const productsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listProducts: builder.query({
      query: ({
        sort,
        pageNumber,
        pageSize,
        search,
        status,
        isVisible,
        sellerUserId,
      } = {}) => ({
        url: ENDPOINTS.admin.products.list,
        params: {
          sort,
          'page[number]': pageNumber,
          'page[size]': pageSize,
          'filter[search]': search || undefined,
          'filter[status]': status && status !== 'all' ? status : undefined,
          'filter[isVisible]':
            isVisible === true || isVisible === false || isVisible === 'true' || isVisible === 'false'
              ? String(isVisible)
              : undefined,
          'filter[sellerUserId]': sellerUserId || undefined,
        },
      }),
      transformResponse: (response) => ({
        products: response?.data?.products ?? [],
        pagination: response?.data?.pagination ?? null,
        statusCounts: response?.data?.statusCounts ?? null,
      }),
      providesTags: ['Product'],
    }),
    getProduct: builder.query({
      query: (id) => ({
        url: ENDPOINTS.admin.products.get(id),
      }),
      transformResponse: (response) => response?.data?.product ?? response?.data ?? null,
      providesTags: (result, error, id) => [{ type: 'Product', id }],
    }),
    getProductStats: builder.query({
      query: () => ({
        url: ENDPOINTS.admin.products.stats,
      }),
      transformResponse: (response) => response?.data?.stats ?? response?.data ?? null,
      providesTags: ['Product'],
    }),
    updateProductStatus: builder.mutation({
      query: ({ id, ...body }) => ({
        url: ENDPOINTS.admin.products.updateStatus(id),
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result, error, { id }) => ['Product', { type: 'Product', id }],
    }),
  }),
});

export const {
  useListProductsQuery,
  useGetProductQuery,
  useGetProductStatsQuery,
  useUpdateProductStatusMutation,
} = productsApi;
