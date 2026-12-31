import { useBoolean, usePopover } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import ListItemText from '@mui/material/ListItemText';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { fCurrency } from 'src/utils/format-number';
import { fDate, fTime } from 'src/utils/format-time';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { CustomPopover } from 'src/components/custom-popover';

import { ProductStatusDialog } from './product-status-dialog';

// ----------------------------------------------------------------------

export function ProductTableRow({ row }) {
  const statusDialog = useBoolean();
  const menuActions = usePopover();
  const detailsHref = paths.dashboard.product.details(row.id);

  const renderMenuActions = () => (
    <CustomPopover
      open={menuActions.open}
      anchorEl={menuActions.anchorEl}
      onClose={menuActions.onClose}
      slotProps={{ arrow: { placement: 'right-top' } }}
    >
      <MenuList>
        <MenuItem
          onClick={() => {
            statusDialog.onTrue();
            menuActions.onClose();
          }}
        >
          <Iconify icon="solar:restart-bold" />
          Update status
        </MenuItem>

        <li>
          <MenuItem component={RouterLink} href={detailsHref} onClick={() => menuActions.onClose()}>
            <Iconify icon="solar:eye-bold" />
            View
          </MenuItem>
        </li>
      </MenuList>
    </CustomPopover>
  );

  return (
    <>
      <TableRow hover tabIndex={-1}>
        <TableCell>
          <Box sx={{ gap: 2, display: 'flex', alignItems: 'center' }}>
            <Avatar
              alt={row.title}
              src={row.coverUrl}
              variant="rounded"
              sx={{ width: 48, height: 48 }}
            />

            <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
              <Link component={RouterLink} href={detailsHref} color="inherit">
                {row.title}
              </Link>
              {row.category ? (
                <Box component="span" sx={{ color: 'text.disabled' }}>
                  {row.category}
                </Box>
              ) : null}
            </Stack>
          </Box>
        </TableCell>

        <TableCell>
          <ListItemText
            primary={row.sellerName || '—'}
            secondary={row.sellerEmail || undefined}
            slotProps={{
              primary: { sx: { typography: 'body2' } },
              secondary: { sx: { color: 'text.disabled' } },
            }}
          />
        </TableCell>

        <TableCell>
          <ListItemText
            primary={fDate(row.createdAt)}
            secondary={fTime(row.createdAt)}
            slotProps={{
              primary: { noWrap: true, sx: { typography: 'body2' } },
              secondary: { sx: { mt: 0.5, typography: 'caption' } },
            }}
          />
        </TableCell>

        <TableCell>{fCurrency(row.price)}</TableCell>

        <TableCell>
          <Label variant="soft" color={row.isVisible ? 'success' : 'default'}>
            {row.isVisible ? 'Visible' : 'Hidden'}
          </Label>
        </TableCell>

        <TableCell>
          <Label variant="soft" color={getProductStatusColor(row.status)}>
            {formatProductStatus(row.status)}
          </Label>
        </TableCell>

        <TableCell align="right" sx={{ px: 1 }}>
          <IconButton color={menuActions.open ? 'inherit' : 'default'} onClick={menuActions.onOpen}>
            <Iconify icon="eva:more-vertical-fill" />
          </IconButton>
        </TableCell>
      </TableRow>

      {renderMenuActions()}

      <ProductStatusDialog
        open={statusDialog.value}
        onClose={statusDialog.onFalse}
        productId={row.id}
        currentStatus={row.status}
        productTitle={row.title}
      />
    </>
  );
}

// ----------------------------------------------------------------------

function formatProductStatus(status) {
  if (!status || status === '—') {
    return '—';
  }

  if (status === 'underReview') {
    return 'Under Review';
  }

  return status.charAt(0).toUpperCase() + status.slice(1);
}

function getProductStatusColor(status) {
  const value = String(status || '').toLowerCase();

  if (['published', 'sold'].includes(value)) {
    return 'success';
  }

  if (['underreview', 'submitted', 'draft'].includes(value)) {
    return 'warning';
  }

  if (['rejected', 'archived'].includes(value)) {
    return 'error';
  }

  return 'default';
}
