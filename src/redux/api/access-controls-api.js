import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------

export const accessControlsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listRoles: builder.query({
      query: () => ENDPOINTS.admin.accessControls.roles,
      transformResponse: (response) => response?.data?.roles ?? [],
      providesTags: ['Role'],
    }),
  }),
});

export const { useListRolesQuery } = accessControlsApi;
