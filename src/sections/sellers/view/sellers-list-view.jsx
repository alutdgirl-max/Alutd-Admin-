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
import { useGetSellerStatusesQuery } from 'src/redux/api/configurations-api';
import {
  useListSellerProfilesQuery,
  useGetSellerProfileStatsQuery,
} from 'src/redux/api/seller-profiles-api';

import { Label } from 'src/components/label';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { useTable, TableNoData, TableHeadCustom, TablePaginationCustom } from 'src/components/table';

import { SellerTableRow } from 'src/sections/sellers/seller-table-row';
import { UserTableToolbar } from 'src/sections/user/user-table-toolbar';
import { SellerStatusDialog } from 'src/sections/sellers/seller-status-dialog';
import { UserTableFiltersResult } from 'src/sections/user/user-table-filters-result';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'displayName', label: 'Name' },
  { id: 'storeName', label: 'Store', width: 200 },
  { id: 'phoneNumber', label: 'Phone number', width: 160 },
  { id: 'sellerType', label: 'Seller type', width: 160 },
  { id: 'status', label: 'Status', width: 140 },
  { id: '', width: 60 },
];

// ----------------------------------------------------------------------

export function SellersListView() {
  const table = useTable({ defaultOrderBy: 'submittedAt', defaultOrder: 'desc' });

  const [statusDialog, setStatusDialog] = useState({
    open: false,
    mode: 'update',
    profile: null,
  });

  const filters = useSetState({ name: '', role: [], status: 'all' });
  const { state: currentFilters } = filters;

  const { data: statuses = [] } = useGetSellerStatusesQuery();

  const statusOptions = useMemo(
    () => [{ value: 'all', label: 'All' }, ...statuses.map((item) => ({ value: item.code, label: item.name }))],
    [statuses]
  );

  const statusLabels = useMemo(
    () =>
      statuses.reduce((acc, item) => {
        acc[item.code] = item.name;
        return acc;
      }, {}),
    [statuses]
  );

  const { data, isLoading } = useListSellerProfilesQuery({
    sort: `${table.order === 'desc' ? '-' : ''}${mapOrderByField(table.orderBy)}`,
    pageNumber: table.page + 1,
    pageSize: table.rowsPerPage,
    search: currentFilters.name,
    status: currentFilters.status,
  });

  const { data: stats } = useGetSellerProfileStatsQuery();

  const tableData = useMemo(
    () => (data?.sellerProfiles ?? []).map(mapSellerProfileRow),
    [data]
  );

  const pagination = data?.pagination ?? {
    pageNumber: table.page + 1,
    pageSize: table.rowsPerPage,
    totalCount: 0,
    totalPages: 0,
  };

  const byStatus = stats?.byStatus ?? {};
  const totalSellers =
    stats?.total ??
    Object.values(byStatus).reduce((sum, count) => sum + Number(count || 0), 0);

  const canReset = !!currentFilters.name || currentFilters.status !== 'all';
  const notFound = !isLoading && !tableData.length;

  const handleFilterStatus = useCallback(
    (event, newValue) => {
      table.onResetPage();
      filters.setState({ status: newValue });
    },
    [filters, table]
  );

  const handleOpenApprove = useCallback((row) => {
    setStatusDialog({ open: true, mode: 'approve', profile: row });
  }, []);

  const handleOpenReject = useCallback((row) => {
    setStatusDialog({ open: true, mode: 'reject', profile: row });
  }, []);

  const handleOpenUpdateStatus = useCallback((row) => {
    setStatusDialog({ open: true, mode: 'update', profile: row });
  }, []);

  const handleCloseStatusDialog = useCallback(() => {
    setStatusDialog({ open: false, mode: 'update', profile: null });
  }, []);

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="List"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Sellers', href: paths.dashboard.sellers.root },
          { name: 'List' },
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
          {statusOptions.map((tab) => {
            const isActive = tab.value === currentFilters.status;
            const count = tab.value === 'all' ? totalSellers : (byStatus[tab.value] ?? 0);

            return (
              <Tab
                key={tab.value}
                iconPosition="end"
                value={tab.value}
                label={tab.label}
                icon={
                  <Label
                    variant={isActive ? 'filled' : 'soft'}
                    color={getStatusTabColor(tab.value)}
                  >
                    {count}
                  </Label>
                }
              />
            );
          })}
        </Tabs>

        <UserTableToolbar
          filters={filters}
          onResetPage={table.onResetPage}
          filterMode="status"
          options={{ statuses: statusOptions }}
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
                  <SellerTableRow
                    key={row.id}
                    row={row}
                    statusLabels={statusLabels}
                    onApprove={handleOpenApprove}
                    onReject={handleOpenReject}
                    onUpdateStatus={handleOpenUpdateStatus}
                  />
                ))}

                <TableNoData notFound={notFound} />
              </TableBody>
            </Table>
          </Scrollbar>
        </Box>

        <TablePaginationCustom
          page={table.page}
          count={pagination.totalCount}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Card>

      <SellerStatusDialog
        open={statusDialog.open}
        onClose={handleCloseStatusDialog}
        mode={statusDialog.mode}
        profileId={statusDialog.profile?.id}
        currentStatus={statusDialog.profile?.status}
        statuses={statuses}
      />

    </DashboardContent>
  );
}

function mapOrderByField(orderBy) {
  switch (orderBy) {
    case 'displayName':
      return 'displayName';
    case 'storeName':
      return 'storeName';
    case 'submittedAt':
      return 'submittedAt';
    case 'reviewedAt':
      return 'reviewedAt';
    case 'createdAt':
      return 'createdAt';
    default:
      return 'submittedAt';
  }
}

function mapSellerProfileRow(profile) {
  const profileImage =
    profile.profileImageUrl ??
    profile.images?.find((image) => image.type === 'profileImageUrl')?.imageUrl ??
    '';

  return {
    id: profile.id,
    userId: profile.userId,
    name: profile.displayName ?? profile.fullName ?? profile.storeName ?? '—',
    storeName: profile.storeName ?? '—',
    email: profile.contactEmail ?? profile.storeEmail ?? profile.email ?? '',
    phoneNumber: profile.contactPhone ?? profile.phoneNumber ?? '—',
    avatarUrl: profileImage,
    sellerType: profile.sellerType?.name ?? profile.sellerType?.code ?? '—',
    status: profile.status ?? 'draft',
  };
}

function getStatusTabColor(status) {
  if (status === 'all') {
    return 'default';
  }

  if (['approved'].includes(status)) {
    return 'success';
  }

  if (['rejected', 'suspended'].includes(status)) {
    return 'error';
  }

  if (['draft', 'submitted', 'underReview'].includes(status)) {
    return 'warning';
  }

  return 'default';
}
