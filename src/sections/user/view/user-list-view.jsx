import { varAlpha } from 'minimal-shared/utils';
import { useBoolean, useSetState } from 'minimal-shared/hooks';
import { useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import TableBody from '@mui/material/TableBody';
import IconButton from '@mui/material/IconButton';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { resolveProfileImageUrl } from 'src/utils/profile-image';

import { DashboardContent } from 'src/layouts/dashboard';
import { useListRolesQuery } from 'src/redux/api/access-controls-api';
import { useListUsersQuery, useUpdateUserStatusMutation } from 'src/redux/api/users-api';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import {
  useTable,
  emptyRows,
  TableNoData,
  getComparator,
  TableEmptyRows,
  TableHeadCustom,
  TableSelectedAction,
  TablePaginationCustom,
} from 'src/components/table';

import { getErrorMessage } from 'src/auth/utils/error-message';

import { UserTableRow } from '../user-table-row';
import { UserTableToolbar } from '../user-table-toolbar';
import { UserTableFiltersResult } from '../user-table-filters-result';

// ----------------------------------------------------------------------

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const TABLE_HEAD = [
  { id: 'name', label: 'Name' },
  { id: 'phoneNumber', label: 'Phone number', width: 180 },
  { id: 'company', label: 'Company', width: 220 },
  { id: 'role', label: 'Role', width: 180 },
  { id: 'status', label: 'Status', width: 100 },
  { id: '', width: 88 },
];

// ----------------------------------------------------------------------

export function UserListView({
  entityLabel = 'User',
  pathsConfig = paths.dashboard.user,
  fixedRoles = [],
  filterMode = 'role',
  showCompany = true,
  showRole = true,
  showCreate = true,
  linkName = true,
}) {
  const table = useTable();
  const tableHead = TABLE_HEAD.filter((column) => {
    if (column.id === 'company') return showCompany;
    if (column.id === 'role') return showRole;
    return true;
  });

  const confirmDialog = useBoolean();

  const [tableData, setTableData] = useState([]);
  const [updateUserStatus] = useUpdateUserStatusMutation();

  const filters = useSetState({ name: '', role: [], status: 'all' });
  const { state: currentFilters, setState: updateFilters } = filters;
  const fixedRoleFilter = fixedRoles.join(',');

  const { data: rolesData } = useListRolesQuery(undefined, {
    skip: filterMode !== 'role',
  });

  const roles = useMemo(
    () => (rolesData ?? []).map((role) => role.name.trim().toLowerCase()),
    [rolesData]
  );

  const roleFilterValues = useMemo(
    () =>
      fixedRoleFilter
        ? fixedRoleFilter.split(',').filter(Boolean)
        : currentFilters.role.map((value) => value.trim().toLowerCase()),
    [fixedRoleFilter, currentFilters.role]
  );

  const { data: usersData } = useListUsersQuery({
    sort: `${table.order === 'desc' ? '-' : ''}${mapOrderByField(table.orderBy)}`,
    pageNumber: table.page + 1,
    pageSize: table.rowsPerPage,
    search: currentFilters.name,
    roles: roleFilterValues,
    status: currentFilters.status,
  });

  useEffect(() => {
    setTableData((usersData?.users ?? []).map(mapUserRow));
  }, [usersData]);

  const pagination = usersData?.pagination ?? {
    pageNumber: table.page + 1,
    pageSize: table.rowsPerPage,
    totalCount: 0,
    totalPages: 0,
  };

  const statusCounts = usersData?.statusCounts ?? {};
  const statusBadgeCounts = {
    all: statusCounts.total ?? statusCounts.all ?? pagination.totalCount ?? 0,
    active: statusCounts.active ?? 0,
    inactive: statusCounts.inactive ?? 0,
  };

  const dataFiltered = applyFilter({
    inputData: tableData,
    comparator: getComparator(table.order, table.orderBy),
  });

  const dataInPage = dataFiltered;

  const canReset =
    !!currentFilters.name || currentFilters.role.length > 0 || currentFilters.status !== 'all';

  const notFound = (!dataFiltered.length && canReset) || !dataFiltered.length;

  const handleToggleStatus = useCallback(
    async (id, isActive) => {
      try {
        await updateUserStatus({ id, isActive }).unwrap();
        toast.success(isActive ? 'User activated!' : 'User deactivated!');
      } catch (error) {
        toast.error(
          getErrorMessage(error) || `Failed to ${isActive ? 'activate' : 'deactivate'} user.`
        );
      }
    },
    [updateUserStatus]
  );

  const handleDeactivateRows = useCallback(async () => {
    try {
      await Promise.all(
        table.selected.map((id) => updateUserStatus({ id, isActive: false }).unwrap())
      );
      toast.success('Users deactivated!');
      table.onUpdatePageDeleteRows(dataInPage.length, dataFiltered.length);
      confirmDialog.onFalse();
    } catch (error) {
      toast.error(getErrorMessage(error) || 'Failed to deactivate users.');
    }
  }, [
    confirmDialog,
    dataFiltered.length,
    dataInPage.length,
    table,
    updateUserStatus,
  ]);

  const handleFilterStatus = useCallback(
    (event, newValue) => {
      table.onResetPage();
      updateFilters({ status: newValue });
    },
    [updateFilters, table]
  );

  const renderConfirmDialog = () => (
    <ConfirmDialog
      open={confirmDialog.value}
      onClose={confirmDialog.onFalse}
      title="Deactivate"
      content={
        <>
          Are you sure want to deactivate <strong> {table.selected.length} </strong> items?
        </>
      }
      action={
        <Button variant="contained" color="error" onClick={handleDeactivateRows}>
          Deactivate
        </Button>
      }
    />
  );

  return (
    <>
      <DashboardContent>
        <CustomBreadcrumbs
          heading="List"
          links={[
            { name: 'Dashboard', href: paths.dashboard.root },
            { name: entityLabel, href: pathsConfig.root },
            { name: 'List' },
          ]}
          action={
            showCreate ? (
              <Button
                component={RouterLink}
                href={pathsConfig.new}
                variant="contained"
                startIcon={<Iconify icon="mingcute:add-line" />}
              >
                {`Add ${entityLabel.toLowerCase()}`}
              </Button>
            ) : null
          }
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
            {STATUS_OPTIONS.map((tab) => (
              <Tab
                key={tab.value}
                iconPosition="end"
                value={tab.value}
                label={tab.label}
                icon={
                  <Label
                    variant={
                      ((tab.value === 'all' || tab.value === currentFilters.status) && 'filled') ||
                      'soft'
                    }
                    color={
                      (tab.value === 'active' && 'success') ||
                      (tab.value === 'inactive' && 'error') ||
                      'default'
                    }
                  >
                    {statusBadgeCounts[tab.value] ?? 0}
                  </Label>
                }
              />
            ))}
          </Tabs>

          <UserTableToolbar
            filters={filters}
            onResetPage={table.onResetPage}
            filterMode={filterMode}
            options={filterMode === 'role' ? { roles } : { statuses: STATUS_OPTIONS }}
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
            <TableSelectedAction
              dense={table.dense}
              numSelected={table.selected.length}
              rowCount={dataFiltered.length}
              onSelectAllRows={(checked) =>
                table.onSelectAllRows(
                  checked,
                  dataFiltered.map((row) => row.id)
                )
              }
              action={
                <Tooltip title="Deactivate">
                  <IconButton color="primary" onClick={confirmDialog.onTrue}>
                    <Iconify icon="solar:forbidden-circle-bold" />
                  </IconButton>
                </Tooltip>
              }
            />

            <Scrollbar>
              <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
                <TableHeadCustom
                  order={table.order}
                  orderBy={table.orderBy}
                  headCells={tableHead}
                  rowCount={dataFiltered.length}
                  numSelected={table.selected.length}
                  onSort={table.onSort}
                  onSelectAllRows={(checked) =>
                    table.onSelectAllRows(
                      checked,
                      dataFiltered.map((row) => row.id)
                    )
                  }
                />

                <TableBody>
                  {dataFiltered.map((row) => (
                    <UserTableRow
                      key={row.id}
                      row={row}
                      selected={table.selected.includes(row.id)}
                      onSelectRow={() => table.onSelectRow(row.id)}
                      onToggleStatus={(isActive) => handleToggleStatus(row.id, isActive)}
                      editHref={pathsConfig.edit(row.id)}
                      showCompany={showCompany}
                      showRole={showRole}
                      linkName={linkName}
                    />
                  ))}

                  <TableEmptyRows
                    height={table.dense ? 56 : 56 + 20}
                    emptyRows={emptyRows(0, table.rowsPerPage, dataFiltered.length)}
                  />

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
      </DashboardContent>

      {renderConfirmDialog()}
    </>
  );
}

// ----------------------------------------------------------------------

function mapOrderByField(orderBy) {
  switch (orderBy) {
    case 'phoneNumber':
      return 'createdAt';
    case 'company':
      return 'createdAt';
    case 'role':
      return 'createdAt';
    case 'status':
      return 'createdAt';
    case 'name':
    default:
      return 'fullName';
  }
}

function mapUserRow(user) {
  const roles = (user.roles ?? []).map((item) => ({
    ...item,
    name: item.name.trim().toLowerCase(),
  }));
  const primaryRole = roles[0]?.name ?? 'user';

  return {
    id: user.id,
    name: user.fullName,
    email: user.email,
    phoneNumber: user.phoneNumber || '-',
    company: '-',
    roles: roles.length ? roles.map((item) => item.name) : [primaryRole],
    role: roles.length ? roles.map((item) => item.name).join(', ') : primaryRole,
    status:
      typeof user.isActive === 'boolean'
        ? user.isActive
          ? 'active'
          : 'inactive'
        : (user.status ?? 'active'),
    isActive: typeof user.isActive === 'boolean' ? user.isActive : user.status !== 'inactive',
    avatarUrl: resolveProfileImageUrl(user),
  };
}

function applyFilter({ inputData, comparator }) {
  const stabilizedThis = inputData.map((el, index) => [el, index]);

  stabilizedThis.sort((a, b) => {
    const order = comparator(a[0], b[0]);
    if (order !== 0) return order;
    return a[1] - b[1];
  });

  return stabilizedThis.map((el) => el[0]);
}
