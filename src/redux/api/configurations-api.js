import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------

export const configurationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSellerStatuses: builder.query({
      query: () => ({
        url: ENDPOINTS.admin.configurations.sellerStatuses,
      }),
      transformResponse: (response) => response?.data?.statuses ?? [],
      providesTags: ['Configuration'],
    }),
  }),
});

export const { useGetSellerStatusesQuery } = configurationsApi;
