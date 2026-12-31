import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';

import { resolveProfileImageUrl } from 'src/utils/profile-image';

// ----------------------------------------------------------------------

export function OrderDetailsSeller({ sellers = [] }) {
  if (!sellers.length) {
    return null;
  }

  return (
    <>
      <Divider sx={{ borderStyle: 'dashed' }} />
      <CardHeader title={sellers.length > 1 ? 'Sellers' : 'Seller'} />
      {sellers.map((seller, index) => {
        const displayName = seller.storeName || seller.name || seller.fullName || '';
        const avatarUrl = seller.avatarUrl || resolveProfileImageUrl(seller) || undefined;

        return (
          <Box
            key={seller.id || seller.email || seller.storeName || index}
            sx={{ p: 3, pt: index ? 0 : 3, display: 'flex' }}
          >
            <Avatar alt={displayName} src={avatarUrl} sx={{ width: 48, height: 48, mr: 2 }}>
              {getNameInitials(displayName)}
            </Avatar>

            <Stack spacing={0.5} sx={{ typography: 'body2', alignItems: 'flex-start' }}>
              <Typography variant="subtitle2">{displayName || '—'}</Typography>
              {seller.storeName && seller.fullName ? (
                <Box sx={{ color: 'text.secondary' }}>{seller.fullName}</Box>
              ) : null}
              {seller.email ? <Box sx={{ color: 'text.secondary' }}>{seller.email}</Box> : null}
            </Stack>
          </Box>
        );
      })}
    </>
  );
}

// ----------------------------------------------------------------------

function getNameInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!parts.length) {
    return '?';
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
}
