import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------
// Attribute values are nested under an attribute:
//   GET   /api/admin/attributes/:attributeId/values
//   POST  /api/admin/attributes/:attributeId/values
//   PATCH /api/admin/attributes/values/:valueId
// ----------------------------------------------------------------------

export const attributeValuesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listAttributeValues: builder.query({
      query: (attributeId) => ({
        url: ENDPOINTS.admin.attributes.values.list(attributeId),
      }),
      transformResponse: (response) => ({
        values: response?.data?.values ?? [],
        pagination: response?.data?.pagination ?? null,
      }),
      providesTags: (result, error, attributeId) => [
        { type: 'AttributeValue', id: attributeId ?? 'LIST' },
      ],
    }),
    createAttributeValues: builder.mutation({
      query: ({ attributeId, values }) => ({
        url: ENDPOINTS.admin.attributes.values.create(attributeId),
        method: 'POST',
        body: { values },
      }),
      invalidatesTags: (result, error, arg) => [
        { type: 'AttributeValue', id: arg?.attributeId ?? 'LIST' },
      ],
    }),
    updateAttributeValue: builder.mutation({
      query: ({ attributeId, valueId, ...body }) => ({
        url: ENDPOINTS.admin.attributes.values.update(valueId),
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result, error, arg) => [
        { type: 'AttributeValue', id: arg?.attributeId ?? 'LIST' },
      ],
    }),
  }),
});

export const {
  useListAttributeValuesQuery,
  useCreateAttributeValuesMutation,
  useUpdateAttributeValueMutation,
} = attributeValuesApi;
