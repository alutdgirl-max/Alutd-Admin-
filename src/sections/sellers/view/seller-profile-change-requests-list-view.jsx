import { varAlpha } from 'minimal-shared/utils';
import { useSetState } from 'minimal-shared/hooks';
import { useMemo, useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';

import { paths } from 'src/routes/paths';

import { DashboardContent } from 'src/layouts/dashboard';
import { useListSellerProfileChangeRequestsQuery } from 'src/redux/api/seller-profile-change-requests-api';

import { Label } from 'src/components/label';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { useTable, TableNoData, TableHeadCustom, TablePaginationCustom } from 'src/components/table';

import { UserTableToolbar } from 'src/sections/user/user-table-toolbar';
import { UserTableFiltersResult } from 'src/sections/user/user-table-filters-result';
import { mapChangeRequestRow } from 'src/sections/sellers/seller-profile-change-request-utils';
import { SellerProfileChangeRequestTableRow } from 'src/sections/sellers/seller-profile-change-request-table-row';
import { SellerProfileChangeRequestStatusDialog } from 'src/sections/sellers/seller-profile-change-request-status-dialog';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'sellerName', label: 'Seller' },
  { id: 'changes', label: 'Requested changes', width: 280 },
  { id: 'createdAt', label: 'Submitted', width: 180 },
  { id: 'reviewedAt', label: 'Reviewed', width: 180 },
  { id: 'status', label: 'Status', width: 160 },
  { id: '', width: 60 },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending approval' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'cancelled', label: 'Cancelled' },
];

// ----------------------------------------------------------------------

export function SellerProfileChangeRequestsListView() {
  const table = useTable({ defaultOrderBy: 'createdAt', defaultOrder: 'desc' });

  const [statusDialog, setStatusDialog] = useState({
    open: false,
    mode: 'approve',
    request: null,
  });

  const filters = useSetState({ name: '', role: [], status: 'pending' });
  const { state: currentFilters } = filters;

  const { data, isLoading } = useListSellerProfileChangeRequestsQuery({
    sort: `${table.order === 'desc' ? '-' : ''}${mapOrderByField(table.orderBy)}`,
    pageNumber: table.page + 1,
    pageSize: table.rowsPerPage,
    search: currentFilters.name,
    status: currentFilters.status,
  });

  const tableData = useMemo(
    () => (data?.changeRequests ?? []).map(mapChangeRequestRow),
    [data]
  );

  const pagination = data?.pagination ?? {
    pageNumber: table.page + 1,
    pageSize: table.rowsPerPage,
    totalCount: 0,
    totalPages: 0,
  };

  const canReset = !!currentFilters.name || currentFilters.status !== 'pending';
  const notFound = !isLoading && !tableData.length;

  const handleFilterStatus = useCallback(
    (event, newValue) => {
      table.onResetPage();
      filters.setState({ status: newValue });
    },
    [filters, table]
  );

  const handleOpenApprove = useCallback((row) => {
    setStatusDialog({ open: true, mode: 'approve', request: row.raw });
  }, []);

  const handleOpenReject = useCallback((row) => {
    setStatusDialog({ open: true, mode: 'reject', request: row.raw });
  }, []);

  const handleCloseStatusDialog = useCallback(() => {
    setStatusDialog({ open: false, mode: 'approve', request: null });
  }, []);

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Profile change requests"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Sellers', href: paths.dashboard.sellers.root },
          { name: 'Profile change requests' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Card>
        <Tabs
          value={currentFilters.status}
          onChange={handleFilterStatus}
          sx={[
            (theme) => ({
              px: { md: 2.5 },
              boxShadow: `inset 0 -2px 0 0 ${varAlpha(theme.vars.palette.grey['500Channel'], 0.08)}`,
            }),
          ]}
        >
          {STATUS_OPTIONS.map((tab) => {
            const isActive = tab.value === currentFilters.status;
            const count =
              tab.value === 'all'
                ? pagination.totalCount
                : data?.statusCounts?.[tab.value] ?? (isActive ? pagination.totalCount : undefined);

            return (
              <Tab
                key={tab.value}
                iconPosition="end"
                value={tab.value}
                label={tab.label}
                icon={
                  isActive && count != null ? (
                    <Label variant="filled" color={getStatusTabColor(tab.value)}>
                      {count}
                    </Label>
                  ) : undefined
                }
              />
            );
          })}
        </Tabs>

        <UserTableToolbar
          filters={filters}
          onResetPage={table.onResetPage}
          filterMode="status"
          options={{ statuses: STATUS_OPTIONS }}
        />

        {canReset && (
          <UserTableFiltersResult
            filters={filters}
            totalResults={pagination.totalCount}
            onResetPage={table.onResetPage}
            sx={{ p: 2.5, pt: 0 }}
          />
        )}

        <Box sx={{ position: 'relative' }}>
          <Scrollbar>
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
                  <SellerProfileChangeRequestTableRow
                    key={row.id}
                    row={row}
                    onApprove={handleOpenApprove}
                    onReject={handleOpenReject}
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

      <SellerProfileChangeRequestStatusDialog
        open={statusDialog.open}
        onClose={handleCloseStatusDialog}
        mode={statusDialog.mode}
        request={statusDialog.request}
      />
    </DashboardContent>
  );
}

function mapOrderByField(orderBy) {
  if (orderBy === 'reviewedAt') {
    return 'reviewedAt';
  }

  return 'createdAt';
}

function getStatusTabColor(status) {
  if (status === 'all') {
    return 'default';
  }

  if (status === 'approved') {
    return 'success';
  }

  if (status === 'rejected') {
    return 'error';
  }

  if (status === 'pending') {
    return 'warning';
  }

  if (status === 'cancelled') {
    return 'default';
  }

  return 'default';
}
