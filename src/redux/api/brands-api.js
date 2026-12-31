import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------

export const brandsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listBrands: builder.query({
      query: ({ sort, pageNumber, pageSize, search, status } = {}) => ({
        url: ENDPOINTS.admin.brands.list,
        params: {
          sort,
          'page[number]': pageNumber,
          'page[size]': pageSize,
          'filter[search]': search || undefined,
          'filter[status]': status && status !== 'all' ? status : undefined,
        },
      }),
      transformResponse: (response) => ({
        brands: response?.data?.brands ?? [],
        pagination: response?.data?.pagination ?? null,
        statusCounts: response?.data?.statusCounts ?? null,
      }),
      providesTags: ['Brand'],
    }),
    createBrand: builder.mutation({
      query: (body) => ({
        url: ENDPOINTS.admin.brands.create,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Brand'],
    }),
    updateBrand: builder.mutation({
      query: ({ id, ...body }) => ({
        url: ENDPOINTS.admin.brands.update(id),
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Brand'],
    }),
    deleteBrand: builder.mutation({
      query: (id) => ({
        url: ENDPOINTS.admin.brands.delete(id),
        method: 'DELETE',
      }),
      invalidatesTags: ['Brand'],
    }),
  }),
});

export const {
  useListBrandsQuery,
  useCreateBrandMutation,
  useUpdateBrandMutation,
  useDeleteBrandMutation,
} = brandsApi;
