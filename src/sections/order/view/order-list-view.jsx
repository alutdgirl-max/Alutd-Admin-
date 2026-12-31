import dayjs from 'dayjs';
import { useMemo, useCallback } from 'react';
import { varAlpha } from 'minimal-shared/utils';
import { useSetState } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Table from '@mui/material/Table';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import TableBody from '@mui/material/TableBody';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';

import { paths } from 'src/routes/paths';

import { fIsAfter } from 'src/utils/format-time';

import { DashboardContent } from 'src/layouts/dashboard';
import { useListOrdersQuery, useGetOrderStatsQuery } from 'src/redux/api/orders-api';

import { Label } from 'src/components/label';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import {
  useTable,
  TableNoData,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { mapOrderRow } from '../map-order';
import { OrderTableRow } from '../order-table-row';
import { OrderTableToolbar } from '../order-table-toolbar';
import { OrderTableFiltersResult } from '../order-table-filters-result';

// ----------------------------------------------------------------------

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'pendingPayment', label: 'Pending payment' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'fulfilled', label: 'Fulfilled' },
  { value: 'refunded', label: 'Refunded' },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: 'all', label: 'All payments' },
  { value: 'paid', label: 'Paid' },
  { value: 'failed', label: 'Failed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const TABLE_HEAD = [
  { id: 'orderNumber', label: 'Order', width: 120 },
  { id: 'name', label: 'Customer' },
  { id: 'createdAt', label: 'Date', width: 140 },
  { id: 'totalQuantity', label: 'Items', width: 100, align: 'center' },
  { id: 'payableAmount', label: 'Amount', width: 140 },
  { id: 'status', label: 'Status', width: 120 },
  { id: '', width: 88 },
];

// ----------------------------------------------------------------------

export function OrderListView() {
  const table = useTable({ defaultOrderBy: 'createdAt', defaultOrder: 'desc' });

  const filters = useSetState({
    name: '',
    status: 'all',
    paymentStatus: 'all',
    startDate: null,
    endDate: null,
  });
  const { state: currentFilters, setState: updateFilters } = filters;

  const dateError = fIsAfter(currentFilters.startDate, currentFilters.endDate);

  const createdAtFrom =
    !dateError && currentFilters.startDate
      ? dayjs(currentFilters.startDate).startOf('day').toISOString()
      : undefined;
  const createdAtTo =
    !dateError && currentFilters.endDate
      ? dayjs(currentFilters.endDate).endOf('day').toISOString()
      : undefined;

  const { data: stats } = useGetOrderStatsQuery();

  const { data, isLoading, isFetching } = useListOrdersQuery({
    sort: `${table.order === 'desc' ? '-' : ''}${mapOrderByField(table.orderBy)}`,
    pageNumber: table.page + 1,
    pageSize: table.rowsPerPage,
    search: currentFilters.name,
    status: currentFilters.status,
    paymentStatus: currentFilters.paymentStatus,
    createdAtFrom,
    createdAtTo,
  });

  const tableData = useMemo(() => (data?.orders ?? []).map(mapOrderRow), [data]);

  const pagination = data?.pagination ?? {
    pageNumber: table.page + 1,
    pageSize: table.rowsPerPage,
    totalCount: 0,
    totalPages: 0,
  };

  const byStatus = stats?.byStatus ?? {};
  const totalOrders =
    stats?.total ??
    Object.values(byStatus).reduce((sum, count) => sum + Number(count || 0), 0);

  const canReset =
    !!currentFilters.name ||
    currentFilters.status !== 'all' ||
    currentFilters.paymentStatus !== 'all' ||
    (!!currentFilters.startDate && !!currentFilters.endDate);

  const notFound = !isLoading && !isFetching && !tableData.length;

  const handleFilterStatus = useCallback(
    (event, newValue) => {
      table.onResetPage();
      updateFilters({ status: newValue });
    },
    [updateFilters, table]
  );

  const handleFilterPaymentStatus = useCallback(
    (event) => {
      table.onResetPage();
      updateFilters({ paymentStatus: event.target.value });
    },
    [updateFilters, table]
  );

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Orders"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Order', href: paths.dashboard.order.root },
          { name: 'List' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Card>
        <Tabs
          value={currentFilters.status}
          onChange={handleFilterStatus}
          variant="scrollable"
          sx={[
            (theme) => ({
              px: { md: 2.5 },
              boxShadow: `inset 0 -2px 0 0 ${varAlpha(theme.vars.palette.grey['500Channel'], 0.08)}`,
            }),
          ]}
        >
          {STATUS_OPTIONS.map((tab) => {
            const isActive = tab.value === currentFilters.status;
            const count = tab.value === 'all' ? totalOrders : (byStatus[tab.value] ?? 0);

            return (
              <Tab
                key={tab.value}
                iconPosition="end"
                value={tab.value}
                label={tab.label}
                icon={
                  <Label
                    variant={isActive ? 'filled' : 'soft'}
                    color={getOrderStatusColor(tab.value)}
                  >
                    {count}
                  </Label>
                }
              />
            );
          })}
        </Tabs>

        <Box
          sx={{
            px: 2.5,
            pt: 2.5,
            display: 'flex',
            justifyContent: { xs: 'stretch', md: 'flex-start' },
          }}
        >
          <FormControl sx={{ width: { xs: 1, md: 240 } }}>
            <InputLabel htmlFor="filter-payment-status-select">Payment status</InputLabel>
            <Select
              label="Payment status"
              value={currentFilters.paymentStatus}
              onChange={handleFilterPaymentStatus}
              inputProps={{ id: 'filter-payment-status-select' }}
            >
              {PAYMENT_STATUS_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <OrderTableToolbar
          filters={filters}
          onResetPage={table.onResetPage}
          dateError={dateError}
        />

        {canReset && (
          <OrderTableFiltersResult
            filters={filters}
            totalResults={pagination.totalCount}
            onResetPage={table.onResetPage}
            sx={{ p: 2.5, pt: 0 }}
          />
        )}

        <Box sx={{ position: 'relative' }}>
          <Scrollbar sx={{ minHeight: 444 }}>
            <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
              <TableHeadCustom
                order={table.order}
                orderBy={table.orderBy}
                headCells={TABLE_HEAD}
                rowCount={tableData.length}
                onSort={table.onSort}
              />

              <TableBody>
                {tableData.map((row) => (
                  <OrderTableRow
                    key={row.id}
                    row={row}
                    selected={false}
                    showCheckbox={false}
                    onSelectRow={() => {}}
                    onDeleteRow={() => {}}
                    detailsHref={paths.dashboard.order.details(row.id)}
                  />
                ))}

                <TableNoData notFound={notFound} />
              </TableBody>
            </Table>
          </Scrollbar>
        </Box>

        <TablePaginationCustom
          page={table.page}
          dense={table.dense}
          count={pagination.totalCount}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onChangeDense={table.onChangeDense}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Card>
    </DashboardContent>
  );
}

// ----------------------------------------------------------------------

function mapOrderByField(orderBy) {
  switch (orderBy) {
    case 'payableAmount':
      return 'payableAmount';
    case 'finalTotal':
      return 'finalTotal';
    case 'updatedAt':
      return 'updatedAt';
    case 'orderNumber':
      return 'createdAt';
    case 'createdAt':
    default:
      return 'createdAt';
  }
}

function getOrderStatusColor(status) {
  if (status === 'fulfilled' || status === 'confirmed') {
    return status === 'fulfilled' ? 'success' : 'info';
  }

  if (status === 'pendingPayment') {
    return 'warning';
  }

  if (status === 'cancelled' || status === 'refunded') {
    return 'error';
  }

  return 'default';
}
