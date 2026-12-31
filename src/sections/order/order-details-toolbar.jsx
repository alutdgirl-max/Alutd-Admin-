import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import { fDateTime } from 'src/utils/format-time';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export function OrderDetailsToolbar({
  status,
  paymentStatus,
  backHref,
  createdAt,
  orderNumber,
  onPrint,
}) {
  return (
    <Box
      sx={{
        gap: 3,
        display: 'flex',
        mb: { xs: 3, md: 5 },
        flexDirection: { xs: 'column', md: 'row' },
      }}
    >
      <Box sx={{ gap: 1, display: 'flex', alignItems: 'flex-start' }}>
        <IconButton component={RouterLink} href={backHref}>
          <Iconify icon="eva:arrow-ios-back-fill" />
        </IconButton>

        <Stack spacing={0.5}>
          <Box sx={{ gap: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
            <Typography variant="h4">Order {orderNumber}</Typography>
            <Label variant="soft" color={getStatusColor(status)}>
              {status}
            </Label>
            {paymentStatus ? (
              <Label variant="soft" color={getPaymentStatusColor(paymentStatus)}>
                payment: {paymentStatus}
              </Label>
            ) : null}
          </Box>

          <Typography variant="body2" sx={{ color: 'text.disabled' }}>
            Created {fDateTime(createdAt)}
          </Typography>
        </Stack>
      </Box>

      <Box
        sx={{
          gap: 1.5,
          flexGrow: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
        }}
      >
        <Button
          color="inherit"
          variant="outlined"
          startIcon={<Iconify icon="solar:printer-minimalistic-bold" />}
          onClick={onPrint}
        >
          Print
        </Button>
      </Box>
    </Box>
  );
}

function getStatusColor(status) {
  const value = String(status || '').toLowerCase();

  if (['completed', 'delivered', 'fulfilled', 'confirmed'].includes(value)) {
    return 'success';
  }

  if (['dispatchinprogress', 'pending', 'processing', 'pendingpayment'].includes(value)) {
    return 'warning';
  }

  if (['cancelled', 'refunded', 'failed'].includes(value)) {
    return 'error';
  }

  return 'default';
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
