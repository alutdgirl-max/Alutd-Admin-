import { varAlpha } from 'minimal-shared/utils';
import { useSetState } from 'minimal-shared/hooks';
import { useMemo, useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Table from '@mui/material/Table';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Checkbox from '@mui/material/Checkbox';
import TextField from '@mui/material/TextField';
import TableBody from '@mui/material/TableBody';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import InputAdornment from '@mui/material/InputAdornment';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { DashboardContent } from 'src/layouts/dashboard';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { chipProps, FiltersBlock, FiltersResult } from 'src/components/filters-result';
import {
  useTable,
  emptyRows,
  rowInPage,
  TableNoData,
  getComparator,
  TableEmptyRows,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { SellerVerificationTableRow } from '../seller-verification-table-row';
import {
  SELLER_TYPE_LABELS,
  SELLER_TYPE_OPTIONS,
  _sellerVerificationList,
} from '../seller-verification-mock';

// ----------------------------------------------------------------------

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'verified', label: 'Verified' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'rejected', label: 'Rejected' },
];

const TABLE_HEAD = [
  { id: 'name', label: 'Name' },
  { id: 'sellerType', label: 'Seller Type', width: 200 },
  { id: 'applicationDate', label: 'Application Date', width: 180 },
  { id: 'country', label: 'Country', width: 160 },
  { id: 'status', label: 'Status', width: 140 },
  { id: '', width: 60 },
];

// ----------------------------------------------------------------------

export function SellerVerificationListView() {
  const router = useRouter();
  const table = useTable({ defaultOrderBy: 'applicationDate', defaultOrder: 'desc' });

  const [tableData, setTableData] = useState(_sellerVerificationList);

  const filters = useSetState({ name: '', sellerType: [], status: 'all' });
  const { state: currentFilters, setState: updateFilters, resetState: resetFilters } = filters;

  const dataFiltered = useMemo(
    () =>
      applyFilter({
        inputData: tableData,
        comparator: getComparator(table.order, table.orderBy),
        filters: currentFilters,
      }),
    [tableData, table.order, table.orderBy, currentFilters]
  );

  const dataInPage = rowInPage(dataFiltered, table.page, table.rowsPerPage);

  const canReset =
    !!currentFilters.name ||
    currentFilters.sellerType.length > 0 ||
    currentFilters.status !== 'all';

  const notFound = !dataFiltered.length;

  const getStatusCount = useCallback(
    (status) =>
      status === 'all'
        ? tableData.length
        : tableData.filter((item) => item.status === status).length,
    [tableData]
  );

  const handleFilterStatus = useCallback(
    (event, newValue) => {
      table.onResetPage();
      updateFilters({ status: newValue });
    },
    [updateFilters, table]
  );

  const handleFilterName = useCallback(
    (event) => {
      table.onResetPage();
      updateFilters({ name: event.target.value });
    },
    [updateFilters, table]
  );

  const handleFilterSellerType = useCallback(
    (event) => {
      const newValue =
        typeof event.target.value === 'string' ? event.target.value.split(',') : event.target.value;

      table.onResetPage();
      updateFilters({ sellerType: newValue });
    },
    [updateFilters, table]
  );

  const handleApprove = useCallback(
    (id) => {
      setTableData((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: 'verified' } : item))
      );
      toast.success('Seller approved');
    },
    [setTableData]
  );

  const handleReject = useCallback(
    (id) => {
      setTableData((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: 'rejected' } : item))
      );
      toast.success('Seller rejected');
    },
    [setTableData]
  );

  const handleView = useCallback(
    (id) => {
      router.push(paths.dashboard.sellers.verificationDetails(id));
    },
    [router]
  );

  const handleResetFilters = useCallback(() => {
    table.onResetPage();
    resetFilters();
  }, [resetFilters, table]);

  const handleRemoveSellerType = useCallback(
    (value) => {
      const newValue = currentFilters.sellerType.filter((item) => item !== value);
      table.onResetPage();
      updateFilters({ sellerType: newValue });
    },
    [updateFilters, table, currentFilters.sellerType]
  );

  const handleRemoveStatus = useCallback(() => {
    table.onResetPage();
    updateFilters({ status: 'all' });
  }, [updateFilters, table]);

  const handleRemoveKeyword = useCallback(() => {
    table.onResetPage();
    updateFilters({ name: '' });
  }, [updateFilters, table]);

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Seller Verification"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Sellers', href: paths.dashboard.sellers.root },
          { name: 'Verification' },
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
                    (tab.value === 'verified' && 'success') ||
                    (tab.value === 'in_progress' && 'warning') ||
                    (tab.value === 'rejected' && 'error') ||
                    'default'
                  }
                >
                  {getStatusCount(tab.value)}
                </Label>
              }
            />
          ))}
        </Tabs>

        <Box
          sx={{
            p: 2.5,
            gap: 2,
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-end', md: 'center' },
          }}
        >
          <FormControl sx={{ flexShrink: 0, width: { xs: 1, md: 240 } }}>
            <InputLabel htmlFor="filter-seller-type-select">Seller Type</InputLabel>
            <Select
              multiple
              label="Seller Type"
              value={currentFilters.sellerType}
              onChange={handleFilterSellerType}
              renderValue={(selected) =>
                selected.map((value) => SELLER_TYPE_LABELS[value] ?? value).join(', ')
              }
              inputProps={{ id: 'filter-seller-type-select' }}
              MenuProps={{ slotProps: { paper: { sx: { maxHeight: 240 } } } }}
            >
              {SELLER_TYPE_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  <Checkbox
                    disableRipple
                    size="small"
                    checked={currentFilters.sellerType.includes(option.value)}
                    slotProps={{ input: { id: `${option.value}-checkbox` } }}
                  />
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            value={currentFilters.name}
            onChange={handleFilterName}
            placeholder="Search by name or country..."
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

        {canReset && (
          <FiltersResult
            totalResults={dataFiltered.length}
            onReset={handleResetFilters}
            sx={{ p: 2.5, pt: 0 }}
          >
            <FiltersBlock label="Status:" isShow={currentFilters.status !== 'all'}>
              <Chip
                {...chipProps}
                label={
                  STATUS_OPTIONS.find((option) => option.value === currentFilters.status)?.label ??
                  currentFilters.status
                }
                onDelete={handleRemoveStatus}
              />
            </FiltersBlock>

            <FiltersBlock label="Seller Type:" isShow={!!currentFilters.sellerType.length}>
              {currentFilters.sellerType.map((value) => (
                <Chip
                  {...chipProps}
                  key={value}
                  label={SELLER_TYPE_LABELS[value] ?? value}
                  onDelete={() => handleRemoveSellerType(value)}
                />
              ))}
            </FiltersBlock>

            <FiltersBlock label="Keyword:" isShow={!!currentFilters.name}>
              <Chip {...chipProps} label={currentFilters.name} onDelete={handleRemoveKeyword} />
            </FiltersBlock>
          </FiltersResult>
        )}

        <Box sx={{ position: 'relative' }}>
          <Scrollbar>
            <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
              <TableHeadCustom
                order={table.order}
                orderBy={table.orderBy}
                headCells={TABLE_HEAD}
                rowCount={dataFiltered.length}
                onSort={table.onSort}
              />

              <TableBody>
                {dataInPage.map((row) => (
                  <SellerVerificationTableRow
                    key={row.id}
                    row={row}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    onView={handleView}
                  />
                ))}

                <TableEmptyRows
                  height={table.dense ? 56 : 56 + 20}
                  emptyRows={emptyRows(table.page, table.rowsPerPage, dataFiltered.length)}
                />

                <TableNoData notFound={notFound} />
              </TableBody>
            </Table>
          </Scrollbar>
        </Box>

        <TablePaginationCustom
          page={table.page}
          dense={table.dense}
          count={dataFiltered.length}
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

function applyFilter({ inputData, comparator, filters }) {
  const { name, status, sellerType } = filters;

  const stabilizedThis = inputData.map((el, index) => [el, index]);

  stabilizedThis.sort((a, b) => {
    const order = comparator(a[0], b[0]);
    if (order !== 0) return order;
    return a[1] - b[1];
  });

  let data = stabilizedThis.map((el) => el[0]);

  if (name) {
    const keyword = name.toLowerCase();
    data = data.filter(
      (item) =>
        item.name.toLowerCase().includes(keyword) ||
        item.country.toLowerCase().includes(keyword) ||
        (item.email ?? '').toLowerCase().includes(keyword)
    );
  }

  if (status !== 'all') {
    data = data.filter((item) => item.status === status);
  }

  if (sellerType.length) {
    data = data.filter((item) => sellerType.includes(item.sellerType));
  }

  return data;
}
