import { useMemo, useState, useCallback } from 'react';
import { useBoolean, useSetState } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import TableBody from '@mui/material/TableBody';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';

import { useListAttributeValuesQuery } from 'src/redux/api/attribute-values-api';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { useTable, TableNoData, TableHeadCustom } from 'src/components/table';

import { AttributeValueTableRow } from 'src/sections/catalog/attribute-value-table-row';
import { AttributeValueCreateDialog } from 'src/sections/catalog/attribute-value-create-dialog';
import { AttributeValueBulkCreateDialog } from 'src/sections/catalog/attribute-value-bulk-create-dialog';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'value', label: 'Value' },
  { id: 'sortOrder', label: 'Sort order', width: 140 },
  { id: '', width: 88 },
];

// ----------------------------------------------------------------------

export function AttributeValuesSection({ attributeId }) {
  const table = useTable({ defaultOrderBy: 'sortOrder' });
  const createDialog = useBoolean();
  const bulkCreateDialog = useBoolean();
  const editDialog = useBoolean();

  const [editingValue, setEditingValue] = useState(null);
  const filters = useSetState({ name: '' });
  const { state: currentFilters } = filters;

  const { data, isLoading } = useListAttributeValuesQuery(attributeId, {
    skip: !attributeId,
  });

  const tableData = useMemo(() => {
    const values = (data?.values ?? []).map(mapAttributeValueRow);
    const search = currentFilters.name.trim().toLowerCase();

    const filtered = search
      ? values.filter((row) => row.value.toLowerCase().includes(search))
      : values;

    const sorted = [...filtered].sort((left, right) => {
      const direction = table.order === 'desc' ? -1 : 1;

      if (table.orderBy === 'sortOrder') {
        return (left.sortOrder - right.sortOrder) * direction;
      }

      return left.value.localeCompare(right.value) * direction;
    });

    return sorted;
  }, [currentFilters.name, data?.values, table.order, table.orderBy]);

  const nextSortOrder = useMemo(() => {
    const maxSortOrder = (data?.values ?? []).reduce(
      (max, item) => Math.max(max, item.sortOrder ?? 0),
      0
    );

    return maxSortOrder + 1;
  }, [data?.values]);

  const notFound = !isLoading && !tableData.length;

  const handleFilterName = useCallback(
    (event) => {
      filters.setState({ name: event.target.value });
    },
    [filters]
  );

  const handleEditRow = useCallback(
    (row) => {
      setEditingValue(row);
      editDialog.onTrue();
    },
    [editDialog]
  );

  const handleCloseEditDialog = useCallback(() => {
    setEditingValue(null);
    editDialog.onFalse();
  }, [editDialog]);

  return (
    <>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{ mb: 2 }}
      >
        <Typography variant="h6">Values</Typography>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <Button
            variant="outlined"
            startIcon={<Iconify icon="solar:upload-bold" />}
            onClick={bulkCreateDialog.onTrue}
            disabled={!attributeId}
          >
            Bulk add
          </Button>

          <Button
            variant="contained"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={createDialog.onTrue}
            disabled={!attributeId}
          >
            Add value
          </Button>
        </Stack>
      </Stack>

      <Card>
        <Box sx={{ p: 2.5, pb: 0 }}>
          <TextField
            fullWidth
            value={currentFilters.name}
            onChange={handleFilterName}
            placeholder="Search values..."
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

        <Box sx={{ position: 'relative' }}>
          <Scrollbar>
            <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 560 }}>
              <TableHeadCustom
                order={table.order}
                orderBy={table.orderBy}
                headCells={TABLE_HEAD}
                onSort={table.onSort}
              />

              <TableBody>
                {tableData.map((row) => (
                  <AttributeValueTableRow
                    key={row.id}
                    row={row}
                    onEditRow={() => handleEditRow(row)}
                  />
                ))}
                <TableNoData notFound={notFound} />
              </TableBody>
            </Table>
          </Scrollbar>
        </Box>
      </Card>

      <AttributeValueCreateDialog
        open={createDialog.value}
        onClose={createDialog.onFalse}
        attributeId={attributeId}
      />
      <AttributeValueBulkCreateDialog
        open={bulkCreateDialog.value}
        onClose={bulkCreateDialog.onFalse}
        attributeId={attributeId}
        defaultStartSortOrder={nextSortOrder}
      />
      <AttributeValueCreateDialog
        open={editDialog.value}
        onClose={handleCloseEditDialog}
        attributeId={attributeId}
        attributeValue={editingValue}
      />
    </>
  );
}

function mapAttributeValueRow(attributeValue) {
  return {
    id: attributeValue.id,
    value: attributeValue.value,
    sortOrder: attributeValue.sortOrder ?? 0,
  };
}
