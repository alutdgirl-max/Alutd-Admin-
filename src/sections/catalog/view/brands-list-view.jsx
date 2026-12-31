import { varAlpha } from 'minimal-shared/utils';
import { useMemo, useState, useCallback } from 'react';
import { useBoolean, useSetState } from 'minimal-shared/hooks';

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

import { DashboardContent } from 'src/layouts/dashboard';
import {
  useListBrandsQuery,
  useUpdateBrandMutation,
  useDeleteBrandMutation,
} from 'src/redux/api/brands-api';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import {
  useTable,
  TableNoData,
  TableHeadCustom,
  TableSelectedAction,
  TablePaginationCustom,
} from 'src/components/table';

import { BrandTableRow } from 'src/sections/catalog/brand-table-row';
import { UserTableToolbar } from 'src/sections/user/user-table-toolbar';
import { BrandCreateDialog } from 'src/sections/catalog/brand-create-dialog';
import { UserTableFiltersResult } from 'src/sections/user/user-table-filters-result';

import { getErrorMessage } from 'src/auth/utils/error-message';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const TABLE_HEAD = [
  { id: 'name', label: 'Name' },
  { id: 'code', label: 'Code', width: 200 },
  { id: 'sortOrder', label: 'Sort order', width: 140 },
  { id: 'status', label: 'Status', width: 120 },
  { id: '', width: 88 },
];

export function BrandsListView() {
  const table = useTable();
  const createDialog = useBoolean();
  const confirmDialog = useBoolean();
  const editDialog = useBoolean();

  const [editingBrand, setEditingBrand] = useState(null);

  const filters = useSetState({ name: '', role: [], status: 'all' });
  const { state: currentFilters } = filters;

  const { data } = useListBrandsQuery({
    sort: `${table.order === 'desc' ? '-' : ''}${mapOrderByField(table.orderBy)}`,
    pageNumber: table.page + 1,
    pageSize: table.rowsPerPage,
    search: currentFilters.name,
    status: currentFilters.status,
  });

  const [deleteBrand] = useDeleteBrandMutation();
  const [updateBrand] = useUpdateBrandMutation();

  const tableData = useMemo(() => (data?.brands ?? []).map(mapBrandRow), [data]);

  const pagination = data?.pagination ?? {
    pageNumber: table.page + 1,
    pageSize: table.rowsPerPage,
    totalCount: 0,
    totalPages: 0,
  };

  const statusCounts = data?.statusCounts ?? { all: 0, active: 0, inactive: 0 };

  const canReset = !!currentFilters.name || currentFilters.status !== 'all';
  const notFound = !tableData.length;

  const handleFilterStatus = useCallback(
    (event, newValue) => {
      table.onResetPage();
      filters.setState({ status: newValue });
    },
    [filters, table]
  );

  const handleEditRow = useCallback((row) => {
    setEditingBrand(row);
    editDialog.onTrue();
  }, [editDialog]);

  const handleCloseEditDialog = useCallback(() => {
    setEditingBrand(null);
    editDialog.onFalse();
  }, [editDialog]);

  const handleDeleteRow = useCallback(
    async (id) => {
      try {
        await deleteBrand(id).unwrap();
        toast.success('Delete success!');
      } catch (error) {
        toast.error(getErrorMessage(error) || 'Failed to delete brand.');
      }
    },
    [deleteBrand]
  );

  const handleToggleStatusRow = useCallback(
    async (row) => {
      const nextActive = row.status !== 'active';
      try {
        await updateBrand({
          id: row.id,
          name: row.name,
          code: row.code,
          isActive: nextActive,
        }).unwrap();
        toast.success(nextActive ? 'Brand activated.' : 'Brand deactivated.');
      } catch (error) {
        toast.error(getErrorMessage(error) || 'Failed to update status.');
      }
    },
    [updateBrand]
  );

  const handleDeleteRows = useCallback(async () => {
    try {
      await Promise.all(table.selected.map((id) => deleteBrand(id).unwrap()));
      table.onSelectAllRows(false, []);
      toast.success('Delete success!');
    } catch (error) {
      toast.error(getErrorMessage(error) || 'Failed to delete brands.');
    }
  }, [deleteBrand, table]);

  const renderConfirmDialog = () => (
    <ConfirmDialog
      open={confirmDialog.value}
      onClose={confirmDialog.onFalse}
      title="Delete"
      content={
        <>
          Are you sure want to delete <strong> {table.selected.length} </strong> items?
        </>
      }
      action={
        <Button
          variant="contained"
          color="error"
          onClick={() => {
            handleDeleteRows();
            confirmDialog.onFalse();
          }}
        >
          Delete
        </Button>
      }
    />
  );

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="List"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Catalog', href: paths.dashboard.catalog.root },
          { name: 'Brands', href: paths.dashboard.catalog.brands.root },
          { name: 'List' },
        ]}
        action={
          <Button
            variant="contained"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={createDialog.onTrue}
          >
            Add brand
          </Button>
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
                    (tab.value === 'inactive' && 'default') ||
                    'default'
                  }
                >
                  {statusCounts[tab.value] ?? 0}
                </Label>
              }
            />
          ))}
        </Tabs>

        <UserTableToolbar filters={filters} onResetPage={table.onResetPage} filterMode="none" />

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
            rowCount={tableData.length}
            onSelectAllRows={(checked) =>
              table.onSelectAllRows(
                checked,
                tableData.map((row) => row.id)
              )
            }
            action={
              <Tooltip title="Delete">
                <IconButton color="primary" onClick={confirmDialog.onTrue}>
                  <Iconify icon="solar:trash-bin-trash-bold" />
                </IconButton>
              </Tooltip>
            }
          />

          <Scrollbar>
            <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
              <TableHeadCustom
                order={table.order}
                orderBy={table.orderBy}
                headCells={TABLE_HEAD}
                rowCount={tableData.length}
                numSelected={table.selected.length}
                onSort={table.onSort}
                onSelectAllRows={(checked) =>
                  table.onSelectAllRows(
                    checked,
                    tableData.map((row) => row.id)
                  )
                }
              />

              <TableBody>
                {tableData.map((row) => (
                  <BrandTableRow
                    key={row.id}
                    row={row}
                    selected={table.selected.includes(row.id)}
                    onSelectRow={() => table.onSelectRow(row.id)}
                    onEditRow={() => handleEditRow(row)}
                    onDeleteRow={() => handleDeleteRow(row.id)}
                    onToggleStatus={() => handleToggleStatusRow(row)}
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

      <BrandCreateDialog open={createDialog.value} onClose={createDialog.onFalse} />
      <BrandCreateDialog
        open={editDialog.value}
        onClose={handleCloseEditDialog}
        brand={editingBrand}
      />
      {renderConfirmDialog()}
    </DashboardContent>
  );
}

function mapOrderByField(orderBy) {
  switch (orderBy) {
    case 'name':
      return 'name';
    case 'code':
      return 'slug';
    case 'sortOrder':
      return 'sortOrder';
    case 'status':
      return 'createdAt';
    default:
      return 'sortOrder';
  }
}

function mapBrandRow(brand) {
  return {
    id: brand.id,
    name: brand.name,
    code: brand.code,
    sortOrder: brand.sortOrder ?? 0,
    status: brand.isActive ? 'active' : 'inactive',
  };
}
