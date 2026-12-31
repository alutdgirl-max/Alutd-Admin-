import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------

export const sellerProfilesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listSellerProfiles: builder.query({
      query: ({ sort, pageNumber, pageSize, search, status, sellerType } = {}) => ({
        url: ENDPOINTS.admin.sellerProfiles.list,
        params: {
          sort,
          'page[number]': pageNumber,
          'page[size]': pageSize,
          'filter[search]': search || undefined,
          'filter[status]': status && status !== 'all' ? status : undefined,
          'filter[sellerType]': sellerType?.length ? sellerType.join(',') : undefined,
        },
      }),
      transformResponse: (response) => ({
        sellerProfiles: response?.data?.sellerProfiles ?? [],
        pagination: response?.data?.pagination ?? null,
        statusCounts: response?.data?.statusCounts ?? null,
      }),
      providesTags: ['SellerProfile'],
    }),
    getSellerProfile: builder.query({
      query: (id) => ({
        url: ENDPOINTS.admin.sellerProfiles.get(id),
      }),
      transformResponse: (response) => response?.data?.sellerProfile ?? null,
      providesTags: (result, error, id) => [{ type: 'SellerProfile', id }],
    }),
    updateSellerProfileStatus: builder.mutation({
      query: ({ id, ...body }) => ({
        url: ENDPOINTS.admin.sellerProfiles.updateStatus(id),
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result, error, { id }) => ['SellerProfile', { type: 'SellerProfile', id }],
    }),
  }),
});

export const { useListSellerProfilesQuery, useGetSellerProfileQuery, useUpdateSellerProfileStatusMutation } =
  sellerProfilesApi;
