import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------
// Tags are nested under a category:
//   GET   /api/admin/categories/:categoryId/tags
//   POST  /api/admin/categories/:categoryId/tags
//   PATCH /api/admin/categories/tags/:tagId
// ----------------------------------------------------------------------

export const tagsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listTags: builder.query({
      query: ({ categoryId, sort, pageNumber, pageSize, search, status } = {}) => ({
        url: ENDPOINTS.admin.categories.tags.list(categoryId),
        params: {
          sort,
          'page[number]': pageNumber,
          'page[size]': pageSize,
          'filter[search]': search || undefined,
          'filter[status]': status && status !== 'all' ? status : undefined,
        },
      }),
      transformResponse: (response) => ({
        tags: response?.data?.tags ?? [],
        pagination: response?.data?.pagination ?? null,
        statusCounts: response?.data?.statusCounts ?? null,
      }),
      providesTags: (result, error, arg) => [{ type: 'Tag', id: arg?.categoryId ?? 'LIST' }],
    }),
    createTag: builder.mutation({
      query: ({ categoryId, ...body }) => ({
        url: ENDPOINTS.admin.categories.tags.create(categoryId),
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, arg) => [{ type: 'Tag', id: arg?.categoryId ?? 'LIST' }],
    }),
    updateTag: builder.mutation({
      query: ({ categoryId, tagId, ...body }) => ({
        url: ENDPOINTS.admin.categories.tags.update(tagId),
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result, error, arg) => [
        { type: 'Tag', id: arg?.categoryId ?? 'LIST' },
        { type: 'Tag', id: arg?.tagId },
      ],
    }),
  }),
});

export const { useListTagsQuery, useCreateTagMutation, useUpdateTagMutation } = tagsApi;
