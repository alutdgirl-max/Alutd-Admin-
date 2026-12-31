import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------
// Subcategories live in the `categories` table on the backend today, so the
// row-level URLs (get/update/delete) currently overlap with categories. We
// still keep a dedicated `ENDPOINTS.admin.subcategories.*` namespace and a
// dedicated RTK slice here so a future split (e.g. a real
// `/api/admin/subcategories/:id`) is a localized change.
//
//   GET    /api/admin/categories/:categoryId/subcategories
//   POST   /api/admin/categories/:categoryId/subcategories
//   GET    /api/admin/categories/:id          (currently shared with categories)
//   PATCH  /api/admin/categories/:id          (currently shared with categories)
//   DELETE /api/admin/categories/:id          (currently shared with categories)
//   GET    /api/admin/categories/:id/attributes
//   POST   /api/admin/categories/:id/attributes
//
// The list response wraps the rows under `data.categories` (not
// `data.subcategories`) because the backend models subcategories as
// categories with a parent.
// ----------------------------------------------------------------------

export const subcategoriesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listSubcategories: builder.query({
      query: ({ categoryId, sort, pageNumber, pageSize, search, status } = {}) => ({
        url: ENDPOINTS.admin.subcategories.list(categoryId),
        params: {
          sort,
          'page[number]': pageNumber,
          'page[size]': pageSize,
          'filter[search]': search || undefined,
          'filter[status]': status && status !== 'all' ? status : undefined,
        },
      }),
      transformResponse: (response) => ({
        subcategories: response?.data?.categories ?? [],
        pagination: response?.data?.pagination ?? null,
        statusCounts: response?.data?.statusCounts ?? null,
      }),
      providesTags: (result, error, arg) => [
        { type: 'Subcategory', id: arg?.categoryId ?? 'LIST' },
      ],
    }),
    getSubcategory: builder.query({
      query: (id) => ({
        url: ENDPOINTS.admin.subcategories.get(id),
      }),
      transformResponse: (response) => response?.data?.category ?? null,
      providesTags: (result, error, id) => [{ type: 'Subcategory', id }],
    }),
    createSubcategory: builder.mutation({
      query: ({ categoryId, ...body }) => ({
        url: ENDPOINTS.admin.subcategories.create(categoryId),
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, arg) => [
        { type: 'Subcategory', id: arg?.categoryId ?? 'LIST' },
      ],
    }),
    updateSubcategory: builder.mutation({
      query: ({ categoryId, id, ...body }) => ({
        url: ENDPOINTS.admin.subcategories.update(id),
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result, error, arg) => [
        { type: 'Subcategory', id: arg?.categoryId ?? 'LIST' },
        { type: 'Subcategory', id: arg?.id },
      ],
    }),
    deleteSubcategory: builder.mutation({
      query: ({ id }) => ({
        url: ENDPOINTS.admin.subcategories.delete(id),
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, arg) => [
        { type: 'Subcategory', id: arg?.categoryId ?? 'LIST' },
      ],
    }),
    listSubcategoryAttributes: builder.query({
      query: (subcategoryId) => ({
        url: ENDPOINTS.admin.subcategories.attributes.list(subcategoryId),
      }),
      transformResponse: (response) => response?.data?.attributes ?? [],
      providesTags: (result, error, subcategoryId) => [
        { type: 'Subcategory', id: `${subcategoryId}-attributes` },
      ],
    }),
    assignSubcategoryAttributes: builder.mutation({
      query: ({ subcategoryId, attributes }) => ({
        url: ENDPOINTS.admin.subcategories.attributes.assign(subcategoryId),
        method: 'POST',
        body: { attributes },
      }),
      invalidatesTags: (result, error, arg) => [
        { type: 'Subcategory', id: `${arg?.subcategoryId}-attributes` },
      ],
    }),
  }),
});

export const {
  useListSubcategoriesQuery,
  useGetSubcategoryQuery,
  useCreateSubcategoryMutation,
  useUpdateSubcategoryMutation,
  useDeleteSubcategoryMutation,
  useListSubcategoryAttributesQuery,
  useAssignSubcategoryAttributesMutation,
} = subcategoriesApi;
