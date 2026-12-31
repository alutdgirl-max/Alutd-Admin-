import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------
// Note: create/update accept a FormData body so image uploads work.
// Do NOT set Content-Type manually — the browser adds the multipart
// boundary automatically when the body is FormData.
// ----------------------------------------------------------------------

export const fashionStylesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listFashionStyles: builder.query({
      query: ({ sort, pageNumber, pageSize, search, status } = {}) => ({
        url: ENDPOINTS.admin.fashionStyles.list,
        params: {
          sort,
          'page[number]': pageNumber,
          'page[size]': pageSize,
          'filter[search]': search || undefined,
          'filter[status]': status && status !== 'all' ? status : undefined,
        },
      }),
      transformResponse: (response) => ({
        fashionStyles: response?.data?.fashionStyles ?? [],
        pagination: response?.data?.pagination ?? null,
        statusCounts: response?.data?.statusCounts ?? null,
      }),
      providesTags: ['FashionStyle'],
    }),
    createFashionStyle: builder.mutation({
      query: (formData) => ({
        url: ENDPOINTS.admin.fashionStyles.create,
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['FashionStyle'],
    }),
    updateFashionStyle: builder.mutation({
      query: ({ id, formData }) => ({
        url: ENDPOINTS.admin.fashionStyles.update(id),
        method: 'PATCH',
        body: formData,
      }),
      invalidatesTags: ['FashionStyle'],
    }),
    deleteFashionStyle: builder.mutation({
      query: (id) => ({
        url: ENDPOINTS.admin.fashionStyles.delete(id),
        method: 'DELETE',
      }),
      invalidatesTags: ['FashionStyle'],
    }),
  }),
});

export const {
  useListFashionStylesQuery,
  useCreateFashionStyleMutation,
  useUpdateFashionStyleMutation,
  useDeleteFashionStyleMutation,
} = fashionStylesApi;
