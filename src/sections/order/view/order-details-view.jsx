import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';

import { fDateTime } from 'src/utils/format-time';

import { DashboardContent } from 'src/layouts/dashboard';

import { Label } from 'src/components/label';

import { OrderDetailsItems } from '../order-details-items';
import { OrderDetailsToolbar } from '../order-details-toolbar';
import { OrderDetailsHistory } from '../order-details-history';
import { OrderDetailsPayment } from '../order-details-payment';
import { OrderDetailsCustomer } from '../order-details-customer';

// ----------------------------------------------------------------------

export function OrderDetailsView({ order }) {
  return (
    <DashboardContent>
      <OrderDetailsToolbar
        status={order?.status}
        paymentStatus={order?.paymentStatus}
        createdAt={order?.createdAt}
        orderNumber={order?.orderNumber}
        backHref={paths.dashboard.order.root}
      />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Box
            sx={{ gap: 3, display: 'flex', flexDirection: { xs: 'column-reverse', md: 'column' } }}
          >
            <OrderDetailsItems
              items={order?.items}
              taxes={order?.taxes}
              shipping={order?.shipping}
              discount={order?.discount}
              couponDiscount={order?.couponDiscount}
              subtotal={order?.subtotal}
              payableAmount={order?.payableAmount}
              currency={order?.currency}
              totalAmount={order?.totalAmount}
            />

            {(order?.history?.timeline?.length || order?.cancelledAt) && (
              <OrderDetailsHistory history={order?.history} />
            )}
          </Box>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <OrderDetailsCustomer customer={order?.customer} />

            <Divider sx={{ borderStyle: 'dashed' }} />
            <OrderDetailsPayment payment={order?.payment} paymentStatus={order?.paymentStatus} />

            {(order?.cancelledAt || order?.cancellationReason || order?.appliedCouponCode) && (
              <>
                <Divider sx={{ borderStyle: 'dashed' }} />
                <CardHeader title="Other details" />
                <Stack spacing={1.5} sx={{ p: 3, pt: 0, typography: 'body2' }}>
                  {order?.appliedCouponCode ? (
                    <DetailRow label="Coupon" value={order.appliedCouponCode} />
                  ) : null}
                  {order?.cancelledAt ? (
                    <DetailRow label="Cancelled at" value={fDateTime(order.cancelledAt)} />
                  ) : null}
                  {order?.cancellationReason ? (
                    <DetailRow
                      label="Cancel reason"
                      value={
                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                          <Typography variant="body2">{order.cancellationReason}</Typography>
                          <Label variant="soft" color="error">
                            cancelled
                          </Label>
                        </Stack>
                      }
                    />
                  ) : null}
                  {order?.updatedAt ? (
                    <DetailRow label="Updated at" value={fDateTime(order.updatedAt)} />
                  ) : null}
                </Stack>
              </>
            )}
          </Card>
        </Grid>
      </Grid>
    </DashboardContent>
  );
}

function DetailRow({ label, value }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
      <Box component="span" sx={{ color: 'text.secondary', width: 120, flexShrink: 0 }}>
        {label}
      </Box>
      <Box sx={{ flex: 1 }}>{value ?? '—'}</Box>
    </Box>
  );
}
