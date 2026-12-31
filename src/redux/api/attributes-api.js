import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------

export const attributesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listAttributes: builder.query({
      query: ({ sort, pageNumber, pageSize, search, status } = {}) => ({
        url: ENDPOINTS.admin.attributes.list,
        params: {
          sort,
          'page[number]': pageNumber,
          'page[size]': pageSize,
          'filter[search]': search || undefined,
          'filter[status]': status && status !== 'all' ? status : undefined,
        },
      }),
      transformResponse: (response) => ({
        attributes: response?.data?.attributes ?? [],
        pagination: response?.data?.pagination ?? null,
        statusCounts: response?.data?.statusCounts ?? null,
      }),
      providesTags: ['Attribute'],
    }),
    getAttribute: builder.query({
      query: (id) => ({
        url: ENDPOINTS.admin.attributes.get(id),
      }),
      transformResponse: (response) => response?.data?.attribute ?? null,
      providesTags: (result, error, id) => [{ type: 'Attribute', id }],
    }),
    createAttribute: builder.mutation({
      query: (body) => ({
        url: ENDPOINTS.admin.attributes.create,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Attribute'],
    }),
    updateAttribute: builder.mutation({
      query: ({ id, ...body }) => ({
        url: ENDPOINTS.admin.attributes.update(id),
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Attribute'],
    }),
    deleteAttribute: builder.mutation({
      query: (id) => ({
        url: ENDPOINTS.admin.attributes.delete(id),
        method: 'DELETE',
      }),
      invalidatesTags: ['Attribute'],
    }),
  }),
});

export const {
  useListAttributesQuery,
  useGetAttributeQuery,
  useCreateAttributeMutation,
  useUpdateAttributeMutation,
  useDeleteAttributeMutation,
} = attributesApi;
