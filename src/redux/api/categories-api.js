import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------

export const categoriesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listCategories: builder.query({
      query: ({ sort, pageNumber, pageSize, search, status } = {}) => ({
        url: ENDPOINTS.admin.categories.list,
        params: {
          sort,
          'page[number]': pageNumber,
          'page[size]': pageSize,
          'filter[search]': search || undefined,
          'filter[status]': status && status !== 'all' ? status : undefined,
        },
      }),
      transformResponse: (response) => ({
        categories: response?.data?.categories ?? [],
        pagination: response?.data?.pagination ?? null,
        statusCounts: response?.data?.statusCounts ?? null,
      }),
      providesTags: ['Category'],
    }),
    getCategory: builder.query({
      query: (id) => ({
        url: ENDPOINTS.admin.categories.get(id),
      }),
      transformResponse: (response) => response?.data?.category ?? null,
      providesTags: (result, error, id) => [{ type: 'Category', id }],
    }),
    createCategory: builder.mutation({
      query: (body) => ({
        url: ENDPOINTS.admin.categories.create,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Category'],
    }),
    updateCategory: builder.mutation({
      query: ({ id, ...body }) => ({
        url: ENDPOINTS.admin.categories.update(id),
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Category'],
    }),
    deleteCategory: builder.mutation({
      query: (id) => ({
        url: ENDPOINTS.admin.categories.delete(id),
        method: 'DELETE',
      }),
      invalidatesTags: ['Category'],
    }),
  }),
});

export const {
  useListCategoriesQuery,
  useGetCategoryQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoriesApi;
