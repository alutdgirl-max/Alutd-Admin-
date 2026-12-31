import { varAlpha } from 'minimal-shared/utils';
import { useMemo, useState, useCallback } from 'react';
import { useBoolean, useSetState } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import TableBody from '@mui/material/TableBody';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import {
  useListSubcategoriesQuery,
  useUpdateSubcategoryMutation,
  useDeleteSubcategoryMutation,
} from 'src/redux/api/subcategories-api';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { ConfirmDialog } from 'src/components/custom-dialog';
import {
  useTable,
  TableNoData,
  TableHeadCustom,
  TableSelectedAction,
  TablePaginationCustom,
} from 'src/components/table';

import { UserTableToolbar } from 'src/sections/user/user-table-toolbar';
import { SubcategoryTableRow } from 'src/sections/catalog/subcategory-table-row';
import { UserTableFiltersResult } from 'src/sections/user/user-table-filters-result';
import { SubcategoryCreateDialog } from 'src/sections/catalog/subcategory-create-dialog';
import { SubcategoryAssignAttributesDialog } from 'src/sections/catalog/subcategory-assign-attributes-dialog';

import { getErrorMessage } from 'src/auth/utils/error-message';

// ----------------------------------------------------------------------

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const TABLE_HEAD = [
  { id: 'name', label: 'Name' },
  { id: 'slug', label: 'Code', width: 200 },
  { id: 'status', label: 'Status', width: 120 },
  { id: '', width: 88 },
];

// ----------------------------------------------------------------------

export function CategorySubcategoriesSection({ categoryId }) {
  const table = useTable();
  const createDialog = useBoolean();
  const confirmDialog = useBoolean();
  const editDialog = useBoolean();

  const [editingSubcategory, setEditingSubcategory] = useState(null);
  const [assigningSubcategory, setAssigningSubcategory] = useState(null);

  const filters = useSetState({ name: '', role: [], status: 'all' });
  const { state: currentFilters } = filters;

  const { data, isLoading } = useListSubcategoriesQuery(
    {
      categoryId,
      sort: `${table.order === 'desc' ? '-' : ''}${mapOrderByField(table.orderBy)}`,
      pageNumber: table.page + 1,
      pageSize: table.rowsPerPage,
      search: currentFilters.name,
      status: currentFilters.status,
    },
    { skip: !categoryId }
  );

  const [deleteSubcategory] = useDeleteSubcategoryMutation();
  const [updateSubcategory] = useUpdateSubcategoryMutation();

  const tableData = useMemo(
    () => (data?.subcategories ?? []).map(mapSubcategoryRow),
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
  const notFound = !isLoading && !tableData.length;

  const handleFilterStatus = useCallback(
    (event, newValue) => {
      table.onResetPage();
      filters.setState({ status: newValue });
    },
    [filters, table]
  );

  const handleEditRow = useCallback(
    (row) => {
      setEditingSubcategory(row);
      editDialog.onTrue();
    },
    [editDialog]
  );

  const handleCloseEditDialog = useCallback(() => {
    setEditingSubcategory(null);
    editDialog.onFalse();
  }, [editDialog]);

  const handleDeleteRow = useCallback(
    async (id) => {
      try {
        await deleteSubcategory({ categoryId, id }).unwrap();
        toast.success('Delete success!');
      } catch (error) {
        toast.error(getErrorMessage(error) || 'Failed to delete subcategory.');
      }
    },
    [deleteSubcategory, categoryId]
  );

  const handleToggleStatusRow = useCallback(
    async (row) => {
      const nextActive = row.status !== 'active';
      try {
        await updateSubcategory({ categoryId, id: row.id, isActive: nextActive }).unwrap();
        toast.success(nextActive ? 'Subcategory activated.' : 'Subcategory deactivated.');
      } catch (error) {
        toast.error(getErrorMessage(error) || 'Failed to update status.');
      }
    },
    [updateSubcategory, categoryId]
  );

  const handleDeleteRows = useCallback(async () => {
    try {
      await Promise.all(
        table.selected.map((id) => deleteSubcategory({ categoryId, id }).unwrap())
      );
      table.onSelectAllRows(false, []);
      toast.success('Delete success!');
    } catch (error) {
      toast.error(getErrorMessage(error) || 'Failed to delete subcategories.');
    }
  }, [deleteSubcategory, table, categoryId]);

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
    <>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{ mb: 2 }}
      >
        <Typography variant="h6">Subcategories</Typography>

        <Button
          variant="contained"
          startIcon={<Iconify icon="mingcute:add-line" />}
          onClick={createDialog.onTrue}
          disabled={!categoryId}
        >
          Add subcategory
        </Button>
      </Stack>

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
            <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 720 }}>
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
                  <SubcategoryTableRow
                    key={row.id}
                    row={row}
                    selected={table.selected.includes(row.id)}
                    onSelectRow={() => table.onSelectRow(row.id)}
                    onEditRow={() => handleEditRow(row)}
                    onDeleteRow={() => handleDeleteRow(row.id)}
                    onToggleStatus={() => handleToggleStatusRow(row)}
                    onAssignAttributes={() => setAssigningSubcategory(row)}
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

      <SubcategoryCreateDialog
        open={createDialog.value}
        onClose={createDialog.onFalse}
        categoryId={categoryId}
      />
      <SubcategoryCreateDialog
        open={editDialog.value}
        onClose={handleCloseEditDialog}
        categoryId={categoryId}
        subcategory={editingSubcategory}
      />
      <SubcategoryAssignAttributesDialog
        open={Boolean(assigningSubcategory)}
        onClose={() => setAssigningSubcategory(null)}
        subcategory={assigningSubcategory}
      />
      {renderConfirmDialog()}
    </>
  );
}

function mapOrderByField(orderBy) {
  switch (orderBy) {
    case 'name':
      return 'name';
    case 'slug':
      return 'slug';
    case 'status':
      return 'createdAt';
    default:
      return 'name';
  }
}

function mapSubcategoryRow(subcategory) {
  return {
    id: subcategory.id,
    name: subcategory.name,
    slug: subcategory.slug,
    status: subcategory.isActive ? 'active' : 'inactive',
  };
}
