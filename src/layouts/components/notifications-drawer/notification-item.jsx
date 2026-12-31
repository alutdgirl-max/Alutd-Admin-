import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import ListItemText from '@mui/material/ListItemText';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';

import { RouterLink } from 'src/routes/components';

import { fToNow } from 'src/utils/format-time';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export function NotificationItem({ notification, onNavigate }) {
  const isProduct = notification.category === 'Product';

  return (
    <ListItemButton
      component={notification.href ? RouterLink : 'div'}
      href={notification.href}
      onClick={onNavigate}
      sx={[
        (theme) => ({
          p: 2.5,
          alignItems: 'flex-start',
          borderBottom: `dashed 1px ${theme.vars.palette.divider}`,
        }),
      ]}
    >
      {notification.isUnRead ? (
        <Box
          sx={{
            top: 26,
            width: 8,
            height: 8,
            right: 20,
            borderRadius: '50%',
            bgcolor: 'info.main',
            position: 'absolute',
          }}
        />
      ) : null}

      <ListItemAvatar>
        <Avatar sx={{ bgcolor: 'background.neutral' }}>
          <Iconify
            icon={isProduct ? 'solar:bag-bold' : 'solar:shop-2-bold'}
            width={24}
          />
        </Avatar>
      </ListItemAvatar>

      <ListItemText
        primary={notification.title}
        secondary={
          <>
            {notification.message ? (
              <Box component="span" sx={{ display: 'block', mb: 0.5, color: 'text.secondary' }}>
                {notification.message}
              </Box>
            ) : null}
            <Box sx={{ gap: 0.5, display: 'flex', alignItems: 'center' }}>
              {fToNow(notification.createdAt)}
              <Box
                component="span"
                sx={{ width: 2, height: 2, borderRadius: '50%', bgcolor: 'currentColor' }}
              />
              {notification.category}
            </Box>
          </>
        }
        slotProps={{
          primary: {
            sx: { mb: 0.5, typography: 'subtitle2' },
          },
          secondary: {
            sx: {
              typography: 'caption',
              color: 'text.disabled',
            },
          },
        }}
      />
    </ListItemButton>
  );
}
