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
import TableBody from '@mui/material/TableBody';
import Typography from '@mui/material/Typography';

import { useListTagsQuery, useUpdateTagMutation } from 'src/redux/api/tags-api';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { useTable, TableNoData, TableHeadCustom, TablePaginationCustom } from 'src/components/table';

import { TagTableRow } from 'src/sections/catalog/tag-table-row';
import { UserTableToolbar } from 'src/sections/user/user-table-toolbar';
import { TagCreateDialog } from 'src/sections/catalog/tag-create-dialog';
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
  { id: 'code', label: 'Code', width: 180 },
  { id: 'description', label: 'Description' },
  { id: 'sortOrder', label: 'Sort order', width: 120, align: 'center' },
  { id: 'status', label: 'Status', width: 120 },
  { id: '', width: 88 },
];

// ----------------------------------------------------------------------

export function CategoryTagsSection({ categoryId }) {
  const table = useTable({ defaultOrderBy: 'sortOrder' });
  const createDialog = useBoolean();
  const editDialog = useBoolean();

  const [editingTag, setEditingTag] = useState(null);

  const filters = useSetState({ name: '', role: [], status: 'all' });
  const { state: currentFilters } = filters;

  const { data, isLoading } = useListTagsQuery(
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

  const [updateTag] = useUpdateTagMutation();

  const tableData = useMemo(() => (data?.tags ?? []).map(mapTagRow), [data]);

  const pagination = data?.pagination ?? {
    pageNumber: table.page + 1,
    pageSize: table.rowsPerPage,
    totalCount: 0,
    totalPages: 0,
  };

  const statusCounts = data?.statusCounts ?? { all: 0, active: 0, inactive: 0 };

  const nextSortOrder = useMemo(() => {
    const maxSortOrder = (data?.tags ?? []).reduce(
      (max, item) => Math.max(max, item.sortOrder ?? 0),
      0
    );
    return maxSortOrder + 1;
  }, [data?.tags]);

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
      setEditingTag(row);
      editDialog.onTrue();
    },
    [editDialog]
  );

  const handleCloseEditDialog = useCallback(() => {
    setEditingTag(null);
    editDialog.onFalse();
  }, [editDialog]);

  const handleToggleStatusRow = useCallback(
    async (row) => {
      const nextActive = row.status !== 'active';
      try {
        await updateTag({
          categoryId,
          tagId: row.id,
          name: row.name,
          code: row.code,
          isActive: nextActive,
        }).unwrap();
        toast.success(nextActive ? 'Tag activated.' : 'Tag deactivated.');
      } catch (error) {
        toast.error(getErrorMessage(error) || 'Failed to update status.');
      }
    },
    [updateTag, categoryId]
  );

  return (
    <>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{ mt: 4, mb: 2 }}
      >
        <Typography variant="h6">Tags</Typography>

        <Button
          variant="contained"
          startIcon={<Iconify icon="mingcute:add-line" />}
          onClick={createDialog.onTrue}
          disabled={!categoryId}
        >
          Add tag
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
          <Scrollbar>
            <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 880 }}>
              <TableHeadCustom
                order={table.order}
                orderBy={table.orderBy}
                headCells={TABLE_HEAD}
                onSort={table.onSort}
              />

              <TableBody>
                {tableData.map((row) => (
                  <TagTableRow
                    key={row.id}
                    row={row}
                    onEditRow={() => handleEditRow(row)}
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

      <TagCreateDialog
        open={createDialog.value}
        onClose={createDialog.onFalse}
        categoryId={categoryId}
        defaultSortOrder={nextSortOrder}
      />
      <TagCreateDialog
        open={editDialog.value}
        onClose={handleCloseEditDialog}
        categoryId={categoryId}
        tag={editingTag}
      />
    </>
  );
}

function mapOrderByField(orderBy) {
  switch (orderBy) {
    case 'name':
      return 'name';
    case 'code':
      return 'code';
    case 'sortOrder':
      return 'sortOrder';
    case 'status':
      return 'createdAt';
    default:
      return 'sortOrder';
  }
}

function mapTagRow(tag) {
  return {
    id: tag.id,
    name: tag.name,
    code: tag.code ?? tag.slug ?? '',
    description: tag.description ?? '',
    sortOrder: tag.sortOrder ?? 0,
    isActive: tag.isActive !== false,
    status: tag.isActive === false ? 'inactive' : 'active',
  };
}
