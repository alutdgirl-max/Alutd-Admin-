import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { fNumber, fPercent } from 'src/utils/format-number';

import { DashboardContent } from 'src/layouts/dashboard';
import { SeoIllustration } from 'src/assets/illustrations';
import { useGetOrderStatsQuery } from 'src/redux/api/orders-api';
import { useGetProductStatsQuery } from 'src/redux/api/products-api';
import { useGetSellerProfileStatsQuery } from 'src/redux/api/seller-profiles-api';

import { Iconify } from 'src/components/iconify';

import { useAuthContext } from 'src/auth/hooks';

import { AppWelcome } from '../app-welcome';

// ----------------------------------------------------------------------

export function OverviewAppView() {
  const { user } = useAuthContext();
  const theme = useTheme();

  const { data: productStats } = useGetProductStatsQuery();
  const { data: orderStats } = useGetOrderStatsQuery();
  const { data: sellerStats } = useGetSellerProfileStatsQuery();

  const productTotal = productStats?.total ?? 0;
  const orderTotal = orderStats?.total ?? 0;
  const sellerTotal = sellerStats?.total ?? 0;

  const productsByStatus = productStats?.byStatus ?? {};
  const ordersByStatus = orderStats?.byStatus ?? {};
  const sellersByStatus = sellerStats?.byStatus ?? {};
  const ordersByPaymentStatus = orderStats?.byPaymentStatus ?? {};
  const productsVisible = productStats?.visible;
  const productsHidden = productStats?.hidden;

  return (
    <DashboardContent maxWidth="xl">
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <AppWelcome
            title={`Welcome back 👋 \n ${user?.displayName ?? 'Admin'}`}
            description="Admin dashboard overview for products, orders, and sellers."
            img={<SeoIllustration hideBackground />}
            action={
              <Button component={RouterLink} href={paths.dashboard.product.root} variant="contained">
                View products
              </Button>
            }
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ p: 3, height: 1, bgcolor: 'primary.lighter', color: 'primary.darker' }}>
            <Typography variant="h6">Quick links</Typography>
            <Stack spacing={1.5} sx={{ mt: 2 }}>
              <Button component={RouterLink} href={paths.dashboard.order.root} variant="soft">
                Orders
              </Button>
              <Button component={RouterLink} href={paths.dashboard.sellers.list} variant="soft">
                Sellers
              </Button>
              <Button component={RouterLink} href={paths.dashboard.product.root} variant="soft">
                Products
              </Button>
            </Stack>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <StatCard
            title="Total products"
            total={productTotal}
            href={paths.dashboard.product.root}
            icon="solar:bag-4-bold-duotone"
            color={theme.vars.palette.primary.main}
            softColor={theme.vars.palette.primary.lighter}
            meta={
              productsVisible != null || productsHidden != null
                ? [
                    { label: 'Visible', value: productsVisible ?? 0 },
                    { label: 'Hidden', value: productsHidden ?? 0 },
                  ]
                : null
            }
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <StatCard
            title="Total orders"
            total={orderTotal}
            href={paths.dashboard.order.root}
            icon="solar:cart-large-2-bold-duotone"
            color={theme.vars.palette.info.main}
            softColor={theme.vars.palette.info.lighter}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <StatCard
            title="Total sellers"
            total={sellerTotal}
            href={paths.dashboard.sellers.list}
            icon="solar:shop-bold-duotone"
            color={theme.vars.palette.warning.main}
            softColor={theme.vars.palette.warning.lighter}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <StatusBreakdownCard
            title="Products by status"
            data={productsByStatus}
            total={productTotal}
            href={paths.dashboard.product.root}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <StatusBreakdownCard
            title="Orders by status"
            data={ordersByStatus}
            total={orderTotal}
            href={paths.dashboard.order.root}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <StatusBreakdownCard
            title="Sellers by status"
            data={sellersByStatus}
            total={sellerTotal}
            href={paths.dashboard.sellers.list}
          />
        </Grid>

        {Object.keys(ordersByPaymentStatus).length ? (
          <Grid size={{ xs: 12, md: 4 }}>
            <StatusBreakdownCard
              title="Orders by payment"
              data={ordersByPaymentStatus}
              total={Object.values(ordersByPaymentStatus).reduce((sum, n) => sum + Number(n || 0), 0)}
              href={paths.dashboard.order.root}
            />
          </Grid>
        ) : null}
      </Grid>
    </DashboardContent>
  );
}

// ----------------------------------------------------------------------

function StatCard({ title, total, href, color, softColor, icon, meta }) {
  return (
    <Card sx={{ p: 3, height: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
            {title}
          </Typography>
          <Typography variant="h3" sx={{ mt: 1, color }}>
            {fNumber(total)}
          </Typography>
        </Box>

        <Box
          sx={{
            width: 48,
            height: 48,
            display: 'flex',
            borderRadius: 1.5,
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: softColor,
            color,
          }}
        >
          <Iconify icon={icon} width={26} />
        </Box>
      </Box>

      {meta?.length ? (
        <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
          {meta.map((item) => (
            <Box key={item.label}>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {item.label}
              </Typography>
              <Typography variant="subtitle2">{fNumber(item.value)}</Typography>
            </Box>
          ))}
        </Stack>
      ) : null}

      <Button
        component={RouterLink}
        href={href}
        size="small"
        color="inherit"
        endIcon={<Iconify icon="eva:arrow-ios-forward-fill" width={16} />}
        sx={{ mt: 2, px: 0, typography: 'subtitle2' }}
      >
        View all
      </Button>
    </Card>
  );
}

function StatusBreakdownCard({ title, data, total = 0, href }) {
  const theme = useTheme();
  const entries = Object.entries(data || {})
    .map(([key, value]) => ({
      key,
      value: Number(value) || 0,
      label: formatStatusLabel(key),
      color: getStatusColor(key, theme),
    }))
    .sort((a, b) => b.value - a.value);

  const safeTotal = total || entries.reduce((sum, item) => sum + item.value, 0) || 1;
  const activeEntries = entries.filter((item) => item.value > 0);
  const emptyEntries = entries.filter((item) => item.value === 0);

  return (
    <Card sx={{ p: 3, height: 1, display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
        <Typography variant="h6">{title}</Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {fNumber(total)} total
        </Typography>
      </Box>

      {entries.length ? (
        <Stack spacing={2} sx={{ flexGrow: 1 }}>
          {activeEntries.map((item) => {
            const percent = (item.value / safeTotal) * 100;

            return (
              <Box key={item.key}>
                <Box
                  sx={{
                    mb: 0.75,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        flexShrink: 0,
                        borderRadius: 0.5,
                        bgcolor: item.color,
                      }}
                    />
                    <Typography variant="body2" noWrap>
                      {item.label}
                    </Typography>
                  </Box>

                  <Typography variant="subtitle2" sx={{ whiteSpace: 'nowrap' }}>
                    {fNumber(item.value)}
                    <Box component="span" sx={{ color: 'text.secondary', typography: 'caption', ml: 0.75 }}>
                      {fPercent(percent)}
                    </Box>
                  </Typography>
                </Box>

                <LinearProgress
                  variant="determinate"
                  value={Math.min(percent, 100)}
                  sx={{
                    height: 8,
                    borderRadius: 1,
                    bgcolor: 'background.neutral',
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 1,
                      bgcolor: item.color,
                    },
                  }}
                />
              </Box>
            );
          })}

          {emptyEntries.length ? (
            <Box sx={{ pt: activeEntries.length ? 0.5 : 0 }}>
              <Typography variant="caption" sx={{ color: 'text.disabled', mb: 1, display: 'block' }}>
                No activity
              </Typography>
              <Stack direction="row" flexWrap="wrap" gap={1}>
                {emptyEntries.map((item) => (
                  <Typography
                    key={item.key}
                    variant="caption"
                    sx={{
                      px: 1,
                      py: 0.5,
                      color: 'text.disabled',
                      bgcolor: 'background.neutral',
                      borderRadius: 1,
                    }}
                  >
                    {item.label}
                  </Typography>
                ))}
              </Stack>
            </Box>
          ) : null}
        </Stack>
      ) : (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          No stats available yet.
        </Typography>
      )}

      {href ? (
        <Button
          component={RouterLink}
          href={href}
          size="small"
          color="inherit"
          endIcon={<Iconify icon="eva:arrow-ios-forward-fill" width={16} />}
          sx={{ mt: 2.5, px: 0, alignSelf: 'flex-start', typography: 'subtitle2' }}
        >
          Open list
        </Button>
      ) : null}
    </Card>
  );
}

function formatStatusLabel(value) {
  return String(value || '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^./, (char) => char.toUpperCase());
}

function getStatusColor(status, theme) {
  const value = String(status || '').toLowerCase();
  const { palette } = theme;

  if (['approved', 'published', 'sold', 'fulfilled', 'paid', 'confirmed', 'active'].includes(value)) {
    return palette.success.main;
  }

  if (['submitted', 'underreview', 'pendingpayment', 'pending', 'draft', 'processing', 'dispatchinprogress'].includes(value)) {
    return palette.warning.main;
  }

  if (['rejected', 'cancelled', 'refunded', 'failed', 'suspended', 'archived', 'hidden'].includes(value)) {
    return palette.error.main;
  }

  if (['visible', 'info'].includes(value)) {
    return palette.info.main;
  }

  return palette.grey[500];
}
