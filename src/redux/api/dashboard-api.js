import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSellerDashboardStats: builder.query({
      query: () => ({
        url: ENDPOINTS.admin.dashboard.sellerStats,
      }),
      transformResponse: (response) => response?.data?.stats ?? response?.data ?? null,
      providesTags: ['Dashboard', 'SellerProfile'],
    }),
  }),
});

export const { useGetSellerDashboardStatsQuery } = dashboardApi;
