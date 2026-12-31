import dayjs from 'dayjs';
import { useMemo, useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Skeleton from '@mui/material/Skeleton';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import InputAdornment from '@mui/material/InputAdornment';

import { paths } from 'src/routes/paths';

import { fCurrency } from 'src/utils/format-number';

import { DashboardContent } from 'src/layouts/dashboard';
import {
  useGetAdminPayoutsQuery,
  useRunAdminSellerPayoutsMutation,
} from 'src/redux/api/payouts-api';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import {
  useTable,
  rowInPage,
  TableNoData,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { SellerPayoutOrdersDialog } from 'src/sections/sellers/seller-payout-orders-dialog';

import { getErrorMessage } from 'src/auth/utils/error-message';

import { SellerPayoutTableRow } from '../seller-payout-table-row';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'name', label: 'Seller' },
  { id: 'totalPayable', label: 'Total Payout', width: 140, align: 'right' },
  { id: 'paidAmount', label: 'Paid', width: 140, align: 'right' },
  { id: 'pendingAmount', label: 'Pending Payout', width: 140, align: 'right' },
  { id: 'commission', label: 'Commission', width: 140, align: 'right' },
  { id: '', label: 'Action', width: 88, align: 'right' },
];

// ----------------------------------------------------------------------

export function SellerPayoutsView() {
  const table = useTable({ defaultRowsPerPage: 25 });

  const [search, setSearch] = useState('');
  const [payoutDialog, setPayoutDialog] = useState({
    open: false,
    seller: null,
  });

  const { data, isLoading, isFetching } = useGetAdminPayoutsQuery({
    from: dayjs().startOf('year').format('YYYY-MM-DD'),
    to: dayjs().format('YYYY-MM-DD'),
  });

  const [runSellerPayouts, { isLoading: isPaying }] = useRunAdminSellerPayoutsMutation();

  const sellers = data?.sellers ?? [];

  const dataFiltered = useMemo(() => applySellerSearch(sellers, search), [sellers, search]);

  const dataInPage = useMemo(
    () => rowInPage(dataFiltered, table.page, table.rowsPerPage),
    [dataFiltered, table.page, table.rowsPerPage]
  );

  const selectedSellers = useMemo(
    () => dataFiltered.filter((seller) => table.selected.includes(seller.id)),
    [dataFiltered, table.selected]
  );

  const selectedPendingTotal = useMemo(
    () => selectedSellers.reduce((sum, seller) => sum + (Number(seller.pendingAmount) || 0), 0),
    [selectedSellers]
  );

  const selectedCommissionTotal = useMemo(
    () => selectedSellers.reduce((sum, seller) => sum + (Number(seller.commission) || 0), 0),
    [selectedSellers]
  );

  const payTotal = selectedPendingTotal;
  const notFound = !isLoading && !isFetching && !dataFiltered.length;

  const handleSearch = useCallback(
    (event) => {
      table.onResetPage();
      setSearch(event.target.value);
    },
    [table]
  );

  const handleOpenPendingPayouts = useCallback((row) => {
    setPayoutDialog({ open: true, seller: row });
  }, []);

  const handleClosePayoutDialog = useCallback(() => {
    setPayoutDialog({ open: false, seller: null });
  }, []);

  const handlePaySelected = async () => {
    const sellerIds = table.selected.filter(Boolean);

    if (!sellerIds.length) {
      toast.error('Select at least one seller.');
      return;
    }

    if (!payTotal) {
      toast.error('Selected sellers have no pending payouts.');
      return;
    }

    try {
      const result = await runSellerPayouts({ sellerIds }).unwrap();
      table.setSelected([]);
      table.onResetPage();

      const paidCount = Number(result?.paid ?? 0);
      const failedCount = Number(result?.failed ?? 0);
      const amountPaid = Number(result?.amountPaid ?? payTotal);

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
        `Paid ${fCurrency(amountPaid)} across ${paidCount || selectedSellers.length} payout${
          (paidCount || selectedSellers.length) === 1 ? '' : 's'
        }.`
      );
    } catch (error) {
      toast.error(getErrorMessage(error) || 'Failed to run seller payouts.');
    }
  };

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Seller Payouts"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Payout', href: paths.dashboard.payout.root },
          { name: 'Seller Payouts' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Card>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          alignItems={{ xs: 'stretch', md: 'center' }}
          justifyContent="space-between"
          sx={{ p: 2.5 }}
        >
          <Stack spacing={0.5}>
            <Typography variant="h6">Sellers with payouts due</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Select sellers to pay in bulk, or open pending payouts per seller.
            </Typography>
          </Stack>

          {table.selected.length ? (
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              alignItems={{ xs: 'stretch', sm: 'center' }}
            >
              <Stack spacing={0.25} sx={{ minWidth: 140 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Pay total
                </Typography>
                <Typography variant="subtitle1">{fCurrency(payTotal) || '$0'}</Typography>
                <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                  Commission {fCurrency(selectedCommissionTotal) || '$0'}
                </Typography>
              </Stack>

              <LoadingButton
                variant="contained"
                color="primary"
                loading={isPaying}
                startIcon={<Iconify icon="solar:wad-of-money-bold" />}
                onClick={handlePaySelected}
              >
                Pay selected ({table.selected.length})
              </LoadingButton>
            </Stack>
          ) : null}
        </Stack>

        <Box sx={{ px: 2.5, pb: 2.5 }}>
          <TextField
            fullWidth
            value={search}
            onChange={handleSearch}
            placeholder="Search seller name, email or phone..."
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Box>

        <Box>
          <Scrollbar>
            <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
              <TableHeadCustom
                headCells={TABLE_HEAD}
                rowCount={dataFiltered.length}
                numSelected={table.selected.length}
                onSelectAllRows={(checked) =>
                  table.onSelectAllRows(
                    checked,
                    dataFiltered.map((seller) => seller.id)
                  )
                }
              />

              <TableBody>
                {isLoading || isFetching
                  ? Array.from({ length: table.rowsPerPage }).map((_, index) => (
                      <TableRow key={`skeleton-${index}`}>
                        <TableCell colSpan={TABLE_HEAD.length + 1}>
                          <Skeleton variant="rounded" height={56} />
                        </TableCell>
                      </TableRow>
                    ))
                  : dataInPage.map((row) => (
                      <SellerPayoutTableRow
                        key={row.id}
                        row={row}
                        selected={table.selected.includes(row.id)}
                        onSelectRow={() => table.onSelectRow(row.id)}
                        onPendingPayouts={handleOpenPendingPayouts}
                      />
                    ))}

                <TableNoData notFound={notFound} />
              </TableBody>
            </Table>
          </Scrollbar>
        </Box>

        <TablePaginationCustom
          page={table.page}
          count={dataFiltered.length}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Card>

      <SellerPayoutOrdersDialog
        open={payoutDialog.open}
        onClose={handleClosePayoutDialog}
        seller={payoutDialog.seller}
      />
    </DashboardContent>
  );
}

function applySellerSearch(sellers, search) {
  const query = search.trim().toLowerCase();

  if (!query) {
    return sellers;
  }

  return sellers.filter((seller) =>
    [seller.name, seller.storeName, seller.email, seller.phoneNumber]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query))
  );
}
