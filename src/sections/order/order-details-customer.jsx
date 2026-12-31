import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';

import { resolveProfileImageUrl } from 'src/utils/profile-image';

// ----------------------------------------------------------------------

export function OrderDetailsCustomer({ customer }) {
  const avatarUrl = customer?.avatarUrl || resolveProfileImageUrl(customer) || undefined;

  return (
    <>
      <CardHeader title="Buyer" />
      <Box sx={{ p: 3, display: 'flex' }}>
        <Avatar alt={customer?.name} src={avatarUrl} sx={{ width: 48, height: 48, mr: 2 }}>
          {customer?.name?.[0]}
        </Avatar>

        <Stack spacing={0.5} sx={{ typography: 'body2', alignItems: 'flex-start' }}>
          <Typography variant="subtitle2">{customer?.name || '—'}</Typography>
          {customer?.email ? <Box sx={{ color: 'text.secondary' }}>{customer.email}</Box> : null}
          {customer?.phoneNumber ? (
            <Box sx={{ color: 'text.secondary' }}>{customer.phoneNumber}</Box>
          ) : null}
        </Stack>
      </Box>
    </>
  );
}
