import dayjs from 'dayjs';
import { useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import TableRow from '@mui/material/TableRow';
import { useTheme } from '@mui/material/styles';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import { paths } from 'src/routes/paths';

import { fIsAfter } from 'src/utils/format-time';
import { fPercent, fCurrency } from 'src/utils/format-number';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetAdminPayoutsQuery } from 'src/redux/api/payouts-api';

import { Scrollbar } from 'src/components/scrollbar';
import { Chart, useChart } from 'src/components/chart';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { useTable, TableNoData, TableHeadCustom, TablePaginationCustom } from 'src/components/table';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'name', label: 'Seller' },
  { id: 'totalPayable', label: 'Total payable', width: 160, align: 'right' },
  { id: 'paidOut', label: 'Currently paid', width: 160, align: 'right' },
  { id: 'remaining', label: 'Remaining', width: 160, align: 'right' },
  { id: 'commission', label: 'Commission', width: 160, align: 'right' },
];

// ----------------------------------------------------------------------

export function PayoutDashboardView() {
  const theme = useTheme();
  const table = useTable({
    defaultDense: true,
    defaultRowsPerPage: 25,
    defaultOrderBy: 'totalPayable',
    defaultOrder: 'desc',
  });

  const [fromDate, setFromDate] = useState(() => dayjs().startOf('month'));
  const [toDate, setToDate] = useState(() => dayjs());

  const dateError = fIsAfter(fromDate, toDate);

  const from = fromDate ? dayjs(fromDate).format('YYYY-MM-DD') : undefined;
  const to = toDate ? dayjs(toDate).format('YYYY-MM-DD') : undefined;

  const { data, isLoading, isFetching } = useGetAdminPayoutsQuery(
    {
      from: dateError ? undefined : from,
      to: dateError ? undefined : to,
    },
    { skip: dateError }
  );

  const summary = data?.summary ?? {
    alreadyPaidOut: 0,
    remainingToPay: 0,
    commissionEarned: 0,
    alreadyPaidOutPercent: 0,
    remainingToPayPercent: 0,
    commissionEarnedPercent: 0,
  };

  const sellers = useMemo(() => data?.sellers ?? [], [data?.sellers]);
  const sellersInPage = useMemo(
    () =>
      sellers.slice(table.page * table.rowsPerPage, table.page * table.rowsPerPage + table.rowsPerPage),
    [sellers, table.page, table.rowsPerPage]
  );

  const moneyFlowSeries = useMemo(
    () => [
      { label: 'Already paid to sellers', value: summary.alreadyPaidOut },
      { label: 'Remaining to pay', value: summary.remainingToPay },
      { label: 'Commission earned', value: summary.commissionEarned },
    ],
    [summary.alreadyPaidOut, summary.commissionEarned, summary.remainingToPay]
  );

  const chartColors = {
    paid: theme.vars.palette.primary.main,
    paidSoft: theme.vars.palette.primary.lighter,
    remaining: theme.vars.palette.warning.main,
    remainingSoft: theme.vars.palette.warning.lighter,
    commission: theme.vars.palette.info.main,
    commissionSoft: theme.vars.palette.info.lighter,
  };

  const handleFromDateChange = (value) => {
    table.onResetPage();
    setFromDate(value);
  };

  const handleToDateChange = (value) => {
    table.onResetPage();
    setToDate(value);
  };

  const notFound = !isLoading && !isFetching && !sellers.length;

  return (
    <DashboardContent maxWidth="xl">
      <CustomBreadcrumbs
        heading="Payout"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Payout' },
        ]}
        action={
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <DatePicker
              label="From"
              value={fromDate}
              onChange={handleFromDateChange}
              slotProps={{ textField: { size: 'small' } }}
              sx={{ width: { xs: 1, sm: 160 } }}
            />
            <DatePicker
              label="To"
              value={toDate}
              onChange={handleToDateChange}
              slotProps={{
                textField: {
                  size: 'small',
                  error: dateError,
                  helperText: dateError ? 'To date must be after From date' : null,
                },
              }}
              sx={{ width: { xs: 1, sm: 160 } }}
            />
          </Stack>
        }
        sx={{ mb: { xs: 2, md: 3 } }}
      />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <PayoutSummaryCard
            title="Already paid out"
            description="Total amount already sent to sellers"
            total={summary.alreadyPaidOut}
            percent={summary.alreadyPaidOutPercent}
            loading={isLoading}
            color={chartColors.paid}
            softColor={chartColors.paidSoft}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <PayoutSummaryCard
            title="Remaining to pay"
            description="Amount still due to sellers"
            total={summary.remainingToPay}
            percent={summary.remainingToPayPercent}
            loading={isLoading}
            color={chartColors.remaining}
            softColor={chartColors.remainingSoft}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <PayoutSummaryCard
            title="Commission earned"
            description="Platform commission you earned"
            total={summary.commissionEarned}
            percent={summary.commissionEarnedPercent}
            loading={isLoading}
            color={chartColors.commission}
            softColor={chartColors.commissionSoft}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <OverviewDonut
            title="Money overview"
            subheader="Paid, remaining, and commission"
            series={moneyFlowSeries}
            colors={[chartColors.paid, chartColors.remaining, chartColors.commission]}
            loading={isLoading}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Card>
            <Box
              sx={{
                px: 2.5,
                py: 1.5,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Typography variant="h6">Seller-wise payout</Typography>
            </Box>

            <Box sx={{ position: 'relative' }}>
              <Scrollbar>
                <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 800 }}>
                  <TableHeadCustom headCells={TABLE_HEAD} />

                  <TableBody>
                    {isLoading || isFetching
                      ? Array.from({ length: table.rowsPerPage }).map((_, index) => (
                          <TableRow key={`skeleton-${index}`}>
                            <TableCell colSpan={TABLE_HEAD.length}>
                              <Skeleton variant="rounded" height={36} />
                            </TableCell>
                          </TableRow>
                        ))
                      : sellersInPage.map((row) => (
                          <TableRow key={row.id} hover>
                            <TableCell sx={{ verticalAlign: 'middle' }}>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {row.name}
                              </Typography>
                              {row.email ? (
                                <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                                  {row.email}
                                </Typography>
                              ) : null}
                            </TableCell>
                            <TableCell align="right" sx={{ verticalAlign: 'middle' }}>
                              <Typography variant="body2">{fCurrency(row.totalPayable)}</Typography>
                            </TableCell>
                            <TableCell align="right" sx={{ verticalAlign: 'middle' }}>
                              <Typography variant="body2">{fCurrency(row.paidOut)}</Typography>
                            </TableCell>
                            <TableCell align="right" sx={{ verticalAlign: 'middle' }}>
                              <Typography variant="body2">{fCurrency(row.remaining)}</Typography>
                            </TableCell>
                            <TableCell align="right" sx={{ verticalAlign: 'middle' }}>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {fCurrency(row.commission)}
                              </Typography>
                            </TableCell>
                          </TableRow>
                        ))}

                    <TableNoData notFound={notFound} />
                  </TableBody>
                </Table>
              </Scrollbar>
            </Box>

            <TablePaginationCustom
              page={table.page}
              count={sellers.length}
              rowsPerPage={table.rowsPerPage}
              onPageChange={table.onChangePage}
              onRowsPerPageChange={table.onChangeRowsPerPage}
            />
          </Card>
        </Grid>
      </Grid>
    </DashboardContent>
  );
}

// ----------------------------------------------------------------------

function PayoutSummaryCard({ title, description, total, percent, loading, color, softColor }) {
  return (
    <Card sx={{ p: 3, height: 1 }}>
      <Stack spacing={1} sx={{ mb: 1.5 }}>
        <Typography variant="subtitle2">{title}</Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {description}
        </Typography>
      </Stack>

      {loading ? (
        <Skeleton variant="text" width={140} height={40} />
      ) : (
        <Stack direction="row" spacing={2} alignItems="flex-end" justifyContent="space-between">
          <Typography variant="h4">{fCurrency(total)}</Typography>

          <Box
            sx={{
              px: 1,
              py: 0.5,
              borderRadius: 1,
              typography: 'caption',
              fontWeight: 600,
              color,
              bgcolor: softColor,
            }}
          >
            {fPercent(percent)}
          </Box>
        </Stack>
      )}
    </Card>
  );
}

function OverviewDonut({ title, subheader, series, colors, loading }) {
  const chartSeries = series.map((item) => item.value);
  const chartColors = colors;
  const hasData = chartSeries.some((value) => value > 0);

  const chartOptions = useChart({
    chart: { sparkline: { enabled: true } },
    colors: chartColors,
    labels: series.map((item) => item.label),
    stroke: { width: 0 },
    dataLabels: { enabled: true, dropShadow: { enabled: false } },
    tooltip: {
      y: {
        formatter: (value) => fCurrency(value),
        title: { formatter: (seriesName) => seriesName },
      },
    },
    plotOptions: { pie: { donut: { labels: { show: false } } } },
  });

  return (
    <Card>
      <CardHeader title={title} subheader={subheader} />

      {loading ? (
        <Box sx={{ p: 3 }}>
          <Skeleton variant="rounded" height={240} />
        </Box>
      ) : (
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems="center"
          spacing={3}
          sx={{ px: 3, pb: 3 }}
        >
          {hasData ? (
            <Chart
              type="donut"
              series={chartSeries}
              options={chartOptions}
              sx={{
                mx: 'auto',
                width: { xs: 240, md: 280 },
                height: { xs: 240, md: 280 },
              }}
            />
          ) : (
            <Box
              sx={{
                mx: 'auto',
                width: { xs: 240, md: 280 },
                height: { xs: 240, md: 280 },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Typography variant="body2" color="text.secondary">
                No payout data for this range.
              </Typography>
            </Box>
          )}

          <Divider
            flexItem
            orientation="vertical"
            sx={{ display: { xs: 'none', md: 'block' }, borderStyle: 'dashed' }}
          />

          <Divider
            sx={{ display: { xs: 'block', md: 'none' }, borderStyle: 'dashed', width: 1 }}
          />

          <Stack spacing={2} sx={{ width: 1, maxWidth: 420 }}>
            {series.map((item, index) => (
              <Stack
                key={item.label}
                direction="row"
                spacing={1.5}
                alignItems="center"
                justifyContent="space-between"
              >
                <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      bgcolor: chartColors[index % chartColors.length],
                      flexShrink: 0,
                    }}
                  />
                  <Typography variant="body2" noWrap>
                    {item.label}
                  </Typography>
                </Stack>
                <Typography variant="subtitle2">{fCurrency(item.value)}</Typography>
              </Stack>
            ))}
          </Stack>
        </Stack>
      )}
    </Card>
  );
}
