import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------

export const sellerProfileChangeRequestsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listSellerProfileChangeRequests: builder.query({
      query: ({ sort, pageNumber, pageSize, search, status } = {}) => ({
        url: ENDPOINTS.admin.sellerProfileChangeRequests.list,
        params: {
          sort,
          'page[number]': pageNumber,
          'page[size]': pageSize,
          'filter[search]': search || undefined,
          'filter[status]': status && status !== 'all' ? status : undefined,
        },
      }),
      transformResponse: (response) => ({
        changeRequests: response?.data?.changeRequests ?? [],
        pagination: response?.data?.pagination ?? null,
        statusCounts: response?.data?.statusCounts ?? null,
      }),
      providesTags: ['SellerProfileChangeRequest'],
    }),
    getSellerProfileChangeRequest: builder.query({
      query: (id) => ({
        url: ENDPOINTS.admin.sellerProfileChangeRequests.get(id),
      }),
      transformResponse: (response) => response?.data?.changeRequest ?? null,
      providesTags: (result, error, id) => [{ type: 'SellerProfileChangeRequest', id }],
    }),
    updateSellerProfileChangeRequestStatus: builder.mutation({
      query: ({ id, sellerProfileId, ...body }) => ({
        url: ENDPOINTS.admin.sellerProfileChangeRequests.updateStatus(id),
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result, error, { id, status, sellerProfileId }) => {
        const tags = ['SellerProfileChangeRequest', { type: 'SellerProfileChangeRequest', id }];

        if (status === 'approved') {
          tags.push('SellerProfile');

          if (sellerProfileId) {
            tags.push({ type: 'SellerProfile', id: sellerProfileId });
          }
        }

        return tags;
      },
    }),
  }),
});

export const {
  useListSellerProfileChangeRequestsQuery,
  useGetSellerProfileChangeRequestQuery,
  useUpdateSellerProfileChangeRequestStatusMutation,
} = sellerProfileChangeRequestsApi;
