import { useMemo, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Checkbox from '@mui/material/Checkbox';
import Skeleton from '@mui/material/Skeleton';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { fCurrency } from 'src/utils/format-number';

import {
  useGetPendingFailedPayoutsQuery,
  useRunAdminOrderItemPayoutsMutation,
} from 'src/redux/api/payouts-api';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Scrollbar } from 'src/components/scrollbar';
import { EmptyContent } from 'src/components/empty-content';
import { useTable, rowInPage, TablePaginationCustom } from 'src/components/table';

import { getErrorMessage } from 'src/auth/utils/error-message';

// ----------------------------------------------------------------------

export function SellerPayoutOrdersDialog({ open, onClose, seller }) {
  const table = useTable({ defaultRowsPerPage: 25 });
  const sellerId = seller?.sellerId || seller?.id || '';

  const [selected, setSelected] = useState([]);

  const { data, isLoading, isFetching, isError } = useGetPendingFailedPayoutsQuery(
    { sellerId },
    { skip: !open || !sellerId }
  );

  const [runOrderItemPayouts, { isLoading: isPaying }] = useRunAdminOrderItemPayoutsMutation();

  const orders = data?.items ?? [];
  const sellerDetail = data?.seller;
  const summary = data?.summary;

  useEffect(() => {
    if (!open) {
      setSelected([]);
      return;
    }

    setSelected([]);
    table.onResetPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset only when dialog/seller changes
  }, [open, sellerId]);

  const totalAmount = useMemo(
    () =>
      Number(summary?.totalAmount) ||
      orders.reduce((sum, order) => sum + (Number(order.payoutAmount) || 0), 0),
    [orders, summary?.totalAmount]
  );

  const currency = orders[0]?.currency ?? 'USD';

  const selectedAmount = useMemo(
    () =>
      orders
        .filter((order) => selected.includes(order.id))
        .reduce((sum, order) => sum + (Number(order.payoutAmount) || 0), 0),
    [orders, selected]
  );

  const pageOrders = useMemo(
    () => rowInPage(orders, table.page, table.rowsPerPage),
    [orders, table.page, table.rowsPerPage]
  );

  const allSelected = orders.length > 0 && selected.length === orders.length;
  const someSelected = selected.length > 0 && selected.length < orders.length;
  const displayName = sellerDetail?.name || seller?.name || 'Seller';
  const displayEmail = sellerDetail?.email || seller?.email || '';

  const handleToggleAll = (checked) => {
    setSelected(checked ? orders.map((order) => order.id) : []);
  };

  const handleToggleRow = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handlePay = async () => {
    if (!sellerId) {
      toast.error('Missing seller. Please reopen and try again.');
      return;
    }

    const orderItemIds = selected.filter(Boolean);

    if (!orderItemIds.length) {
      toast.error('Select at least one payout.');
      return;
    }

    try {
      const result = await runOrderItemPayouts({ sellerId, orderItemIds }).unwrap();
      const paidCount = Number(result?.paid ?? 0);
      const failedCount = Number(result?.failed ?? 0);
      const amountPaid = Number(result?.amountPaid ?? selectedAmount);

      if (failedCount > 0 && paidCount === 0) {
        toast.error(
          `Payout failed for ${failedCount} item${failedCount === 1 ? '' : 's'}. No amount paid.`
        );
        return;
      }

      if (failedCount > 0) {
        toast.warning(
          `Paid ${fCurrency(amountPaid)} (${paidCount} paid, ${failedCount} failed).`
        );
        return;
      }

      toast.success(
        `Paid ${fCurrency(amountPaid)} across ${paidCount || orderItemIds.length} payout${
          (paidCount || orderItemIds.length) === 1 ? '' : 's'
        }.`
      );
      onClose?.();
    } catch (error) {
      toast.error(getErrorMessage(error) || 'Failed to run order-item payouts.');
    }
  };

  return (
    <Dialog fullWidth maxWidth="md" open={open} onClose={isPaying ? undefined : onClose}>
      <DialogTitle sx={{ pb: 1 }}>
        <Stack spacing={0.5}>
          <Typography variant="h6">Pending payouts</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {displayName}
            {displayEmail ? ` · ${displayEmail}` : ''}
          </Typography>
        </Stack>
      </DialogTitle>

      <DialogContent dividers sx={{ pt: 2.5 }}>
        <Box
          sx={{
            mb: 2.5,
            p: 2.5,
            borderRadius: 2,
            bgcolor: 'background.neutral',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Stack spacing={0.5}>
            <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
              Due total
            </Typography>
            {isLoading ? (
              <Skeleton variant="text" width={140} height={40} />
            ) : (
              <Typography variant="h4">
                {fCurrency(totalAmount) || '$0'}
                <Box component="span" sx={{ ml: 1, typography: 'caption', color: 'text.disabled' }}>
                  {currency}
                </Box>
              </Typography>
            )}
          </Stack>

          {selected.length ? (
            <Stack spacing={0.5} sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Selected ({selected.length})
              </Typography>
              <Typography variant="subtitle1">{fCurrency(selectedAmount) || '$0'}</Typography>
            </Stack>
          ) : null}
        </Box>

        {isLoading || isFetching ? (
          <Stack spacing={1.5}>
            <Skeleton variant="rounded" height={48} />
            <Skeleton variant="rounded" height={48} />
            <Skeleton variant="rounded" height={48} />
          </Stack>
        ) : isError ? (
          <EmptyContent
            filled
            title="Unable to load payouts"
            description="Could not fetch pending or failed payouts for this seller."
            sx={{ py: 6 }}
          />
        ) : !orders.length ? (
          <EmptyContent
            filled
            title="No pending payouts"
            description="This seller has no pending or failed payout orders."
            sx={{ py: 6 }}
          />
        ) : (
          <Box sx={{ position: 'relative' }}>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
              sx={{
                mb: 1.5,
                px: 1,
                py: 0.75,
                borderRadius: 1,
                bgcolor: selected.length ? 'primary.lighter' : 'transparent',
              }}
            >
              <Checkbox
                indeterminate={someSelected}
                checked={allSelected}
                onChange={(event) => handleToggleAll(event.target.checked)}
                slotProps={{
                  input: {
                    id: 'seller-payout-select-all',
                    'aria-label': 'Select all payout orders',
                  },
                }}
              />
              <Typography
                variant="subtitle2"
                sx={{ color: selected.length ? 'primary.main' : 'text.secondary' }}
              >
                {selected.length ? `${selected.length} selected` : 'Select all'}
              </Typography>
            </Stack>

            <Scrollbar sx={{ maxHeight: 420 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox" />
                    <TableCell>Order ID</TableCell>
                    <TableCell align="right">Commission amount</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Payout</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pageOrders.map((order) => {
                    const checked = selected.includes(order.id);
                    const status = order.status || 'pending';

                    return (
                      <TableRow
                        key={order.id}
                        hover
                        selected={checked}
                        onClick={() => handleToggleRow(order.id)}
                        sx={{ cursor: 'pointer' }}
                      >
                        <TableCell
                          padding="checkbox"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <Checkbox
                            checked={checked}
                            onChange={() => handleToggleRow(order.id)}
                            slotProps={{
                              input: {
                                id: `seller-payout-${order.id}`,
                                'aria-label': `Select ${order.orderNumber}`,
                              },
                            }}
                          />
                        </TableCell>

                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                          <Typography variant="subtitle2">{order.orderNumber || '—'}</Typography>
                          {order.subOrderId ? (
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {order.subOrderId}
                            </Typography>
                          ) : null}
                        </TableCell>

                        <TableCell
                          align="right"
                          sx={{ typography: 'body2', whiteSpace: 'nowrap' }}
                        >
                          {fCurrency(order.commissionAmount) || '$0'}
                        </TableCell>

                        <TableCell>
                          <Label
                            variant="soft"
                            color={status === 'failed' ? 'error' : 'warning'}
                          >
                            {status}
                          </Label>
                        </TableCell>

                        <TableCell
                          align="right"
                          sx={{ typography: 'subtitle2', whiteSpace: 'nowrap' }}
                        >
                          {fCurrency(order.payoutAmount) || '—'}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Scrollbar>

            <TablePaginationCustom
              page={table.page}
              count={orders.length}
              rowsPerPage={table.rowsPerPage}
              onPageChange={table.onChangePage}
              onRowsPerPageChange={table.onChangeRowsPerPage}
              rowsPerPageOptions={[5, 10, 25]}
            />
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button color="inherit" disabled={isPaying} onClick={onClose}>
          Close
        </Button>
        <LoadingButton
          variant="contained"
          color="primary"
          loading={isPaying}
          disabled={!selected.length || isLoading}
          onClick={handlePay}
        >
          Pay
          {selected.length ? ` (${selected.length})` : ''}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
}
