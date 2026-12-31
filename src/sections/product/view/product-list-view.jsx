import { useMemo, useCallback } from 'react';
import { varAlpha } from 'minimal-shared/utils';
import { useSetState } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Tabs from '@mui/material/Tabs';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';

import { paths } from 'src/routes/paths';
import { useSearchParams } from 'src/routes/hooks';

import { DashboardContent } from 'src/layouts/dashboard';
import {
  useListProductsQuery,
  useGetProductStatsQuery,
} from 'src/redux/api/products-api';

import { Label } from 'src/components/label';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { chipProps, FiltersBlock, FiltersResult } from 'src/components/filters-result';
import { useTable, TableNoData, TableHeadCustom, TablePaginationCustom } from 'src/components/table';

import { ProductTableRow } from '../admin-product-table-row';
import { AdminProductTableToolbar } from '../admin-product-table-toolbar';

// ----------------------------------------------------------------------

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'published', label: 'Published' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'sold', label: 'Sold' },
  { value: 'archived', label: 'Archived' },
];

const VISIBILITY_OPTIONS = [
  { value: 'all', label: 'All visibility' },
  { value: 'true', label: 'Visible' },
  { value: 'false', label: 'Hidden' },
];

const TABLE_HEAD = [
  { id: 'title', label: 'Product' },
  { id: 'seller', label: 'Seller', width: 220 },
  { id: 'createdAt', label: 'Created', width: 160 },
  { id: 'price', label: 'Price', width: 120 },
  { id: 'isVisible', label: 'Visibility', width: 120 },
  { id: 'status', label: 'Status', width: 120 },
  { id: '', width: 60 },
];

// ----------------------------------------------------------------------

export function ProductListView() {
  const table = useTable({ defaultOrderBy: 'createdAt', defaultOrder: 'desc' });

  const searchParams = useSearchParams();
  const requestedStatus = searchParams.get('status');
  const initialStatus = STATUS_OPTIONS.some((option) => option.value === requestedStatus)
    ? requestedStatus
    : 'all';
  const filters = useSetState({ name: '', status: initialStatus, visibility: 'all' });
  const { state: currentFilters, setState: updateFilters, resetState: resetFilters } = filters;

  const { data: stats } = useGetProductStatsQuery();

  const { data, isLoading, isFetching } = useListProductsQuery({
    sort: `${table.order === 'desc' ? '-' : ''}${mapOrderByField(table.orderBy)}`,
    pageNumber: table.page + 1,
    pageSize: table.rowsPerPage,
    search: currentFilters.name,
    status: currentFilters.status,
    isVisible:
      currentFilters.visibility === 'all' ? undefined : currentFilters.visibility === 'true',
  });

  const tableData = useMemo(() => (data?.products ?? []).map(mapProductRow), [data]);

  const pagination = data?.pagination ?? {
    pageNumber: table.page + 1,
    pageSize: table.rowsPerPage,
    totalCount: 0,
    totalPages: 0,
  };

  const byStatus = stats?.byStatus ?? {};
  const totalProducts =
    stats?.total ??
    Object.values(byStatus).reduce((sum, count) => sum + Number(count || 0), 0);

  const visibilityOptions = useMemo(
    () =>
      VISIBILITY_OPTIONS.map((option) => {
        if (option.value === 'true' && stats?.visible != null) {
          return { ...option, label: `Visible (${stats.visible})` };
        }
        if (option.value === 'false' && stats?.hidden != null) {
          return { ...option, label: `Hidden (${stats.hidden})` };
        }
        return option;
      }),
    [stats?.hidden, stats?.visible]
  );

  const canReset =
    !!currentFilters.name ||
    currentFilters.status !== 'all' ||
    currentFilters.visibility !== 'all';
  const notFound = !isLoading && !isFetching && !tableData.length;

  const handleFilterStatus = useCallback(
    (event, newValue) => {
      table.onResetPage();
      updateFilters({ status: newValue });
    },
    [updateFilters, table]
  );

  const handleResetFilters = useCallback(() => {
    table.onResetPage();
    resetFilters();
  }, [resetFilters, table]);

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Products"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Product', href: paths.dashboard.product.root },
          { name: 'List' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Card>
        <Tabs
          value={currentFilters.status}
          onChange={handleFilterStatus}
          variant="scrollable"
          sx={[
            (theme) => ({
              px: { md: 2.5 },
              boxShadow: `inset 0 -2px 0 0 ${varAlpha(theme.vars.palette.grey['500Channel'], 0.08)}`,
            }),
          ]}
        >
          {STATUS_OPTIONS.map((tab) => {
            const isActive = tab.value === currentFilters.status;
            const count = tab.value === 'all' ? totalProducts : (byStatus[tab.value] ?? 0);

            return (
              <Tab
                key={tab.value}
                iconPosition="end"
                value={tab.value}
                label={tab.label}
                icon={
                  <Label
                    variant={isActive ? 'filled' : 'soft'}
                    color={getProductStatusColor(tab.value)}
                  >
                    {count}
                  </Label>
                }
              />
            );
          })}
        </Tabs>

        <AdminProductTableToolbar
          filters={filters}
          onResetPage={table.onResetPage}
          visibilityOptions={visibilityOptions}
        />

        {canReset && (
          <FiltersResult
            totalResults={pagination.totalCount}
            onReset={handleResetFilters}
            sx={{ p: 2.5, pt: 0 }}
          >
            <FiltersBlock label="Status:" isShow={currentFilters.status !== 'all'}>
              <Chip
                {...chipProps}
                label={currentFilters.status}
                onDelete={() => {
                  table.onResetPage();
                  updateFilters({ status: 'all' });
                }}
                sx={{ textTransform: 'capitalize' }}
              />
            </FiltersBlock>

            <FiltersBlock label="Visibility:" isShow={currentFilters.visibility !== 'all'}>
              <Chip
                {...chipProps}
                label={currentFilters.visibility === 'true' ? 'Visible' : 'Hidden'}
                onDelete={() => {
                  table.onResetPage();
                  updateFilters({ visibility: 'all' });
                }}
              />
            </FiltersBlock>

            <FiltersBlock label="Keyword:" isShow={!!currentFilters.name}>
              <Chip
                {...chipProps}
                label={currentFilters.name}
                onDelete={() => {
                  table.onResetPage();
                  updateFilters({ name: '' });
                }}
              />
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
                rowCount={tableData.length}
                onSort={table.onSort}
              />

              <TableBody>
                {tableData.map((row) => (
                  <ProductTableRow key={row.id} row={row} />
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
    </DashboardContent>
  );
}

// ----------------------------------------------------------------------

function mapOrderByField(orderBy) {
  switch (orderBy) {
    case 'title':
      return 'title';
    case 'price':
      return 'price';
    case 'updatedAt':
      return 'updatedAt';
    case 'createdAt':
    default:
      return 'createdAt';
  }
}

function resolveMediaUrl(media) {
  if (!media) return '';
  if (String(media.mediaType ?? '').toLowerCase() === 'video') {
    return media.thumbnailUrl || media.imageUrl || media.url || '';
  }
  return media.imageUrl || media.url || media.thumbnailUrl || '';
}

function mapProductRow(product) {
  const seller = product.seller ?? product.sellerProfile ?? product.user ?? {};
  const title =
    product.title || product.brand?.name || product.category?.name || 'Untitled product';

  return {
    id: product.id,
    title,
    price: product.price ?? product.finalPrice ?? 0,
    status: product.status ?? '—',
    isVisible: Boolean(product.isVisible),
    createdAt: product.createdAt,
    coverUrl:
      resolveMediaUrl(product.coverMedia) ||
      product.coverUrl ||
      product.thumbnailUrl ||
      resolveMediaUrl(product.images?.[0]) ||
      '',
    category: product.category?.name ?? product.categoryName ?? '',
    sellerName: seller.fullName ?? seller.displayName ?? seller.name ?? seller.storeName ?? '—',
    sellerEmail: seller.email ?? seller.contactEmail ?? '',
  };
}

function getProductStatusColor(status) {
  if (status === 'published' || status === 'sold') {
    return 'success';
  }

  if (status === 'submitted' || status === 'draft' || status === 'underReview') {
    return 'warning';
  }

  if (status === 'archived' || status === 'rejected') {
    return 'error';
  }

  return 'default';
}
