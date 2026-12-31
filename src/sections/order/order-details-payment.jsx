import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';

import { fDateTime } from 'src/utils/format-time';

import { Label } from 'src/components/label';

// ----------------------------------------------------------------------

export function OrderDetailsPayment({ payment, paymentStatus }) {
  return (
    <>
      <CardHeader
        title="Payment"
        action={
          paymentStatus ? (
            <Label variant="soft" color={getPaymentStatusColor(paymentStatus)} sx={{ mr: 2, mt: 1 }}>
              {paymentStatus}
            </Label>
          ) : null
        }
      />
      <Stack spacing={1.5} sx={{ p: 3, typography: 'body2' }}>
        <PaymentRow label="Provider" value={payment?.provider || '—'} />
        <PaymentRow label="Reference" value={payment?.reference || '—'} />
        <PaymentRow label="Intent ID" value={payment?.intentId || '—'} />
        <PaymentRow label="Provider status" value={payment?.providerStatus || '—'} />
        <PaymentRow
          label="Confirmed at"
          value={payment?.confirmedAt ? fDateTime(payment.confirmedAt) : '—'}
        />
        <PaymentRow label="Failure reason" value={payment?.failureReason || '—'} />
        <PaymentRow label="Refund reference" value={payment?.refundReference || '—'} />
      </Stack>
    </>
  );
}

function PaymentRow({ label, value }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
      <Box component="span" sx={{ color: 'text.secondary', width: 140, flexShrink: 0 }}>
        {label}
      </Box>
      <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
        {value}
      </Typography>
    </Box>
  );
}

function getPaymentStatusColor(status) {
  const value = String(status || '').toLowerCase();

  if (['paid', 'completed', 'confirmed'].includes(value)) {
    return 'success';
  }

  if (['pending', 'processing'].includes(value)) {
    return 'warning';
  }

  if (['failed', 'cancelled', 'refunded'].includes(value)) {
    return 'error';
  }

  return 'default';
}
