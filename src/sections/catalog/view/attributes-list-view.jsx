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
  useListAttributesQuery,
  useUpdateAttributeMutation,
  useDeleteAttributeMutation,
} from 'src/redux/api/attributes-api';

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

import { UserTableToolbar } from 'src/sections/user/user-table-toolbar';
import { AttributeTableRow } from 'src/sections/catalog/attribute-table-row';
import { AttributeCreateDialog } from 'src/sections/catalog/attribute-create-dialog';
import { UserTableFiltersResult } from 'src/sections/user/user-table-filters-result';

import { getErrorMessage } from 'src/auth/utils/error-message';

// ----------------------------------------------------------------------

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

// ----------------------------------------------------------------------

export function AttributesListView() {
  const table = useTable({ defaultOrderBy: 'name' });
  const createDialog = useBoolean();
  const confirmDialog = useBoolean();
  const editDialog = useBoolean();

  const [editingAttribute, setEditingAttribute] = useState(null);

  const filters = useSetState({ name: '', role: [], status: 'all' });
  const { state: currentFilters } = filters;

  const { data } = useListAttributesQuery({
    sort: `${table.order === 'desc' ? '-' : ''}${mapOrderByField(table.orderBy)}`,
    pageNumber: table.page + 1,
    pageSize: table.rowsPerPage,
    search: currentFilters.name,
    status: currentFilters.status,
  });

  const [deleteAttribute] = useDeleteAttributeMutation();
  const [updateAttribute] = useUpdateAttributeMutation();

  const tableData = useMemo(
    () => (data?.attributes ?? []).map(mapAttributeRow),
    [data]
  );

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

  const handleEditRow = useCallback(
    (row) => {
      setEditingAttribute(row);
      editDialog.onTrue();
    },
    [editDialog]
  );

  const handleCloseEditDialog = useCallback(() => {
    setEditingAttribute(null);
    editDialog.onFalse();
  }, [editDialog]);

  const handleDeleteRow = useCallback(
    async (id) => {
      try {
        await deleteAttribute(id).unwrap();
        toast.success('Delete success!');
      } catch (error) {
        toast.error(getErrorMessage(error) || 'Failed to delete attribute.');
      }
    },
    [deleteAttribute]
  );

  const handleToggleStatusRow = useCallback(
    async (row) => {
      const nextActive = row.status !== 'active';
      try {
        await updateAttribute({ id: row.id, isActive: nextActive }).unwrap();
        toast.success(nextActive ? 'Attribute activated.' : 'Attribute deactivated.');
      } catch (error) {
        toast.error(getErrorMessage(error) || 'Failed to update status.');
      }
    },
    [updateAttribute]
  );

  const handleDeleteRows = useCallback(async () => {
    try {
      await Promise.all(table.selected.map((id) => deleteAttribute(id).unwrap()));
      table.onSelectAllRows(false, []);
      toast.success('Delete success!');
    } catch (error) {
      toast.error(getErrorMessage(error) || 'Failed to delete attributes.');
    }
  }, [deleteAttribute, table]);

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
          { name: 'Attributes', href: paths.dashboard.catalog.attributes.root },
          { name: 'List' },
        ]}
        action={
          <Button
            variant="contained"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={createDialog.onTrue}
          >
            Add attribute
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
                  <AttributeTableRow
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

      <AttributeCreateDialog open={createDialog.value} onClose={createDialog.onFalse} />
      <AttributeCreateDialog
        open={editDialog.value}
        onClose={handleCloseEditDialog}
        attribute={editingAttribute}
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
      return 'code';
    case 'status':
      return 'createdAt';
    default:
      return 'name';
  }
}

function mapAttributeRow(attribute) {
  return {
    id: attribute.id,
    name: attribute.name,
    code: attribute.code ?? attribute.slug,
    sortOrder: attribute.sortOrder ?? 0,
    status: attribute.isActive ? 'active' : 'inactive',
  };
}
