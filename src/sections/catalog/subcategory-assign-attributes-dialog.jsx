import { useSetState } from 'minimal-shared/hooks';
import { useRef, useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Switch from '@mui/material/Switch';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Checkbox from '@mui/material/Checkbox';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import InputAdornment from '@mui/material/InputAdornment';
import FormControlLabel from '@mui/material/FormControlLabel';
import CircularProgress from '@mui/material/CircularProgress';

import { useListAttributesQuery } from 'src/redux/api/attributes-api';
import {
  useListSubcategoryAttributesQuery,
  useAssignSubcategoryAttributesMutation,
} from 'src/redux/api/subcategories-api';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import {
  useTable,
  TableNoData,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { getErrorMessage } from 'src/auth/utils/error-message';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'name', label: 'Name' },
  { id: 'code', label: 'Code', width: 180 },
  { id: 'sortOrder', label: 'Sort order', width: 120 },
  { id: 'required', label: 'Required', width: 120, sort: false },
];

function mapAssignedAttribute(item) {
  const attributeId = item?.attributeId ?? item?.id ?? item?.attribute?.id;

  return {
    attributeId,
    isRequired: Boolean(item?.isRequired),
  };
}

function mapAttributeRow(attribute) {
  return {
    id: attribute.id,
    name: attribute.name,
    code: attribute.code ?? attribute.slug,
    sortOrder: attribute.sortOrder ?? 0,
  };
}

// ----------------------------------------------------------------------

export function SubcategoryAssignAttributesDialog({ open, onClose, subcategory = null }) {
  const table = useTable({ defaultRowsPerPage: 5, defaultOrderBy: 'name' });
  const filters = useSetState({ name: '', role: [], status: 'active' });
  const { state: currentFilters } = filters;

  const [selectedMap, setSelectedMap] = useState({});
  const [submitError, setSubmitError] = useState('');
  const initializedRef = useRef(false);

  const subcategoryId = subcategory?.id;

  const { data: attributesData, isFetching: isFetchingAttributes } = useListAttributesQuery(
    {
      sort: `${table.order === 'desc' ? '-' : ''}${mapOrderByField(table.orderBy)}`,
      pageNumber: table.page + 1,
      pageSize: table.rowsPerPage,
      search: currentFilters.name,
      status: currentFilters.status,
    },
    { skip: !open }
  );

  const { data: assignedAttributes = [], isLoading: isLoadingAssigned, isError: isAssignedError } =
    useListSubcategoryAttributesQuery(subcategoryId, {
      skip: !open || !subcategoryId,
    });

  const [assignAttributes, { isLoading: isSubmitting }] = useAssignSubcategoryAttributesMutation();

  const tableData = useMemo(
    () => (attributesData?.attributes ?? []).map(mapAttributeRow),
    [attributesData]
  );

  const pagination = attributesData?.pagination ?? {
    pageNumber: table.page + 1,
    pageSize: table.rowsPerPage,
    totalCount: 0,
    totalPages: 0,
  };

  const selectedCount = Object.keys(selectedMap).length;
  const isLoading = isLoadingAssigned && !isAssignedError;
  const notFound = !isFetchingAttributes && !tableData.length;

  useEffect(() => {
    if (!open) {
      initializedRef.current = false;
      setSelectedMap({});
      setSubmitError('');
      return;
    }

    initializedRef.current = false;
    table.onResetPage();
    filters.setState({ name: '', role: [], status: 'active' });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset search/pagination when dialog opens
  }, [open, subcategoryId]);

  useEffect(() => {
    if (!open || !subcategoryId || initializedRef.current) {
      return;
    }

    if (isLoadingAssigned && !isAssignedError) {
      return;
    }

    const nextSelectedMap = {};
    assignedAttributes.forEach((item) => {
      const mapped = mapAssignedAttribute(item);
      if (mapped.attributeId) {
        nextSelectedMap[mapped.attributeId] = mapped;
      }
    });

    setSelectedMap(nextSelectedMap);
    initializedRef.current = true;
  }, [
    open,
    subcategoryId,
    isLoadingAssigned,
    isAssignedError,
    assignedAttributes,
  ]);

  const handleClose = () => {
    onClose();
  };

  const handleFilterName = useCallback(
    (event) => {
      table.onResetPage();
      filters.setState({ name: event.target.value });
    },
    [filters, table]
  );

  const handleToggleSelect = useCallback((attributeId) => {
    setSelectedMap((current) => {
      if (current[attributeId]) {
        const next = { ...current };
        delete next[attributeId];
        return next;
      }

      return {
        ...current,
        [attributeId]: { attributeId, isRequired: false },
      };
    });
  }, []);

  const handleToggleRequired = useCallback((attributeId) => {
    setSelectedMap((current) => {
      const currentItem = current[attributeId];
      if (!currentItem) {
        return current;
      }

      return {
        ...current,
        [attributeId]: {
          ...currentItem,
          isRequired: !currentItem.isRequired,
        },
      };
    });
  }, []);

  const handleSelectAllOnPage = useCallback(
    (checked) => {
      setSelectedMap((current) => {
        const next = { ...current };

        tableData.forEach((row) => {
          if (checked) {
            next[row.id] = next[row.id] ?? { attributeId: row.id, isRequired: false };
          } else {
            delete next[row.id];
          }
        });

        return next;
      });
    },
    [tableData]
  );

  const handleAssign = async () => {
    if (!subcategoryId) {
      setSubmitError('Missing subcategory. Please reload and try again.');
      return;
    }

    setSubmitError('');

    try {
      await assignAttributes({
        subcategoryId,
        attributes: Object.values(selectedMap),
      }).unwrap();

      toast.success('Attributes assigned successfully!');
      handleClose();
    } catch (error) {
      setSubmitError(getErrorMessage(error) || 'Failed to assign attributes.');
    }
  };

  const pageSelectedCount = tableData.filter((row) => Boolean(selectedMap[row.id])).length;

  return (
    <Dialog fullWidth maxWidth="md" open={open} onClose={isSubmitting ? undefined : handleClose}>
      <DialogTitle>
        Assign attributes
        {subcategory?.name ? ` · ${subcategory.name}` : ''}
      </DialogTitle>

      <DialogContent dividers sx={{ p: 0 }}>
        <Stack spacing={0}>
          {submitError ? (
            <Alert severity="error" sx={{ m: 2.5, mb: 0 }}>
              {submitError}
            </Alert>
          ) : null}

          <Box sx={{ p: 2.5, pb: 0 }}>
            <TextField
              fullWidth
              value={currentFilters.name}
              onChange={handleFilterName}
              placeholder="Search attributes..."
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

          <Box sx={{ position: 'relative', minHeight: 280 }}>
            {isLoading ? (
              <Stack alignItems="center" justifyContent="center" sx={{ py: 8 }}>
                <CircularProgress size={32} />
              </Stack>
            ) : (
              <Scrollbar>
                <Table size="small" sx={{ minWidth: 640 }}>
                  <TableHeadCustom
                    order={table.order}
                    orderBy={table.orderBy}
                    headCells={TABLE_HEAD}
                    rowCount={tableData.length}
                    numSelected={pageSelectedCount}
                    onSort={table.onSort}
                    onSelectAllRows={handleSelectAllOnPage}
                  />

                  <TableBody>
                    {tableData.map((row) => {
                      const isSelected = Boolean(selectedMap[row.id]);
                      const isRequired = selectedMap[row.id]?.isRequired ?? false;

                      return (
                        <TableRow key={row.id} hover selected={isSelected}>
                          <TableCell padding="checkbox">
                            <Checkbox
                              checked={isSelected}
                              indeterminate={false}
                              onChange={() => handleToggleSelect(row.id)}
                              slotProps={{
                                input: {
                                  id: `${row.id}-assign-checkbox`,
                                  'aria-label': `${row.id} assign checkbox`,
                                },
                              }}
                            />
                          </TableCell>
                          <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.name}</TableCell>
                          <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.code}</TableCell>
                          <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.sortOrder}</TableCell>
                          <TableCell>
                            <FormControlLabel
                              control={
                                <Switch
                                  size="small"
                                  checked={isRequired}
                                  disabled={!isSelected}
                                  onChange={() => handleToggleRequired(row.id)}
                                />
                              }
                              label={isRequired ? 'Yes' : 'No'}
                              sx={{ m: 0 }}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    <TableNoData notFound={notFound} />
                  </TableBody>
                </Table>
              </Scrollbar>
            )}
          </Box>

          <TablePaginationCustom
            page={table.page}
            dense={table.dense}
            count={pagination.totalCount}
            rowsPerPage={table.rowsPerPage}
            onPageChange={table.onChangePage}
            onRowsPerPageChange={table.onChangeRowsPerPage}
            sx={{ borderTop: (theme) => `dashed 1px ${theme.vars.palette.divider}` }}
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'space-between', px: 3 }}>
        <Box sx={{ typography: 'body2', color: 'text.secondary' }}>
          {selectedCount} attribute{selectedCount === 1 ? '' : 's'} selected
        </Box>

        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" color="inherit" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>

          <LoadingButton variant="contained" loading={isSubmitting} onClick={handleAssign}>
            Assign
          </LoadingButton>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}

function mapOrderByField(orderBy) {
  switch (orderBy) {
    case 'name':
      return 'name';
    case 'code':
      return 'code';
    default:
      return 'name';
  }
}
