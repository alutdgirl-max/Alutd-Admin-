import { baseApi } from './base-api';
import { ENDPOINTS } from './endpoints';

// ----------------------------------------------------------------------

function mapSellerRow(seller) {
  return {
    id: seller.sellerId,
    sellerId: seller.sellerId,
    name: seller.name ?? seller.sellerName ?? '—',
    phoneNumber: seller.mobileNumber ?? seller.phoneNumber ?? '',
    email: seller.email ?? '',
    avatarUrl: seller.avatarUrl ?? '',
    storeName: seller.storeName ?? '',
    totalPayable: Number(seller.totalPayable ?? 0),
    paidAmount: Number(seller.paid ?? seller.currentlyPaid ?? 0),
    pendingAmount: Number(seller.pendingPayout ?? seller.remaining ?? 0),
    failedAmount: Number(seller.failedAmount ?? 0),
    commission: Number(seller.totalCommission ?? seller.commission ?? 0),
    // dashboard aliases
    paidOut: Number(seller.paid ?? seller.currentlyPaid ?? 0),
    remaining: Number(seller.pendingPayout ?? seller.remaining ?? 0),
  };
}

export const payoutsApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getAdminPayouts: builder.query({
      query: ({ from, to } = {}) => ({
        url: ENDPOINTS.admin.payouts.list,
        params: {
          'filter[from]': from || undefined,
          'filter[to]': to || undefined,
        },
      }),
      transformResponse: (response) => {
        const payload = response?.data ?? {};
        const summary = payload.summary ?? {};
        const sellers = (payload.sellers ?? []).map(mapSellerRow);

        return {
          summary: {
            alreadyPaidOut: Number(summary.alreadyPaidOut ?? 0),
            remainingToPay: Number(summary.remainingToPay ?? 0),
            commissionEarned: Number(summary.commissionEarned ?? 0),
            alreadyPaidOutPercent: Number(summary.alreadyPaidOutPercent ?? 0),
            remainingToPayPercent: Number(summary.remainingToPayPercent ?? 0),
            commissionEarnedPercent: Number(summary.commissionEarnedPercent ?? 0),
            from: summary.from ?? null,
            to: summary.to ?? null,
          },
          sellers,
        };
      },
      providesTags: ['Payout'],
    }),
    getPendingFailedPayouts: builder.query({
      query: ({ sellerId } = {}) => ({
        url: ENDPOINTS.admin.payouts.pendingFailed,
        params: {
          sellerId: sellerId || undefined,
        },
      }),
      transformResponse: (response) => {
        const payload = response?.data ?? {};
        const summary = payload.summary ?? {};
        const sellers = (payload.sellers ?? []).map((seller) => ({
          sellerId: seller.sellerId,
          name: seller.name ?? '—',
          mobileNumber: seller.mobileNumber ?? '',
          email: seller.email ?? '',
          pendingAmount: Number(seller.pendingAmount ?? 0),
          failedAmount: Number(seller.failedAmount ?? 0),
          totalAmount: Number(seller.totalAmount ?? 0),
          itemCount: Number(seller.itemCount ?? 0),
          items: (seller.items ?? []).map((item) => ({
            id: item.orderItemId,
            orderItemId: item.orderItemId,
            orderId: item.orderId,
            orderNumber: item.orderNumber ?? item.orderId ?? '—',
            subOrderId: item.subOrderId ?? null,
            listingTitle: item.listingTitle ?? '',
            listingSku: item.listingSku ?? '',
            commissionAmount: Number(item.commissionAmount ?? 0),
            payoutAmount: Number(item.payoutAmount ?? item.finalLineTotal ?? 0),
            currency: item.currency ?? 'USD',
            status: item.sellerPayoutStatus ?? 'pending',
            createdAt: item.createdAt ?? item.orderCreatedAt ?? null,
          })),
        }));

        return {
          summary: {
            pendingAmount: Number(summary.pendingAmount ?? 0),
            failedAmount: Number(summary.failedAmount ?? 0),
            totalAmount: Number(summary.totalAmount ?? 0),
            sellerCount: Number(summary.sellerCount ?? 0),
            itemCount: Number(summary.itemCount ?? 0),
          },
          sellers,
          seller: sellers[0] ?? null,
          items: sellers[0]?.items ?? [],
        };
      },
      providesTags: (result, error, arg) => [
        'Payout',
        { type: 'Payout', id: `pending-failed-${arg?.sellerId || 'all'}` },
      ],
    }),
    runAdminSellerPayouts: builder.mutation({
      query: (body) => ({
        url: ENDPOINTS.admin.payouts.run,
        method: 'POST',
        body,
      }),
      transformResponse: (response) => response?.data ?? response,
      invalidatesTags: ['Payout'],
    }),
    runAdminOrderItemPayouts: builder.mutation({
      query: ({ sellerId, orderItemIds }) => ({
        url: ENDPOINTS.admin.payouts.orderItemsRun,
        method: 'POST',
        body: {
          sellerId,
          orderItemIds,
        },
      }),
      transformResponse: (response) => response?.data ?? response,
      invalidatesTags: ['Payout'],
    }),
  }),
});

export const useGetAdminPayoutsQuery = payoutsApi.useGetAdminPayoutsQuery;
export const useGetPendingFailedPayoutsQuery = payoutsApi.useGetPendingFailedPayoutsQuery;
export const useRunAdminSellerPayoutsMutation = payoutsApi.useRunAdminSellerPayoutsMutation;
export const useRunAdminOrderItemPayoutsMutation = payoutsApi.useRunAdminOrderItemPayoutsMutation;
