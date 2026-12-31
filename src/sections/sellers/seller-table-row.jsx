import { usePopover } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { CustomPopover } from 'src/components/custom-popover';

// ----------------------------------------------------------------------

export function SellerTableRow({ row, statusLabels = {}, onApprove, onReject, onUpdateStatus }) {
  const menuActions = usePopover();

  const detailsHref = paths.dashboard.sellers.detail(row.id);

  const renderMenuActions = () => (
    <CustomPopover
      open={menuActions.open}
      anchorEl={menuActions.anchorEl}
      onClose={menuActions.onClose}
      slotProps={{ arrow: { placement: 'right-top' } }}
    >
      <MenuList>
        <MenuItem component={RouterLink} href={detailsHref} onClick={menuActions.onClose}>
          <Iconify icon="solar:eye-bold" />
          View
        </MenuItem>

        <MenuItem
          onClick={() => {
            onUpdateStatus?.(row);
            menuActions.onClose();
          }}
        >
          <Iconify icon="solar:settings-bold" />
          Update status
        </MenuItem>

        {row.status !== 'approved' ? (
          <MenuItem
            onClick={() => {
              onApprove?.(row);
              menuActions.onClose();
            }}
            sx={{ color: 'success.main' }}
          >
            <Iconify icon="solar:check-circle-bold" />
            Approve
          </MenuItem>
        ) : null}

        {row.status !== 'rejected' ? (
          <MenuItem
            onClick={() => {
              onReject?.(row);
              menuActions.onClose();
            }}
            sx={{ color: 'error.main' }}
          >
            <Iconify icon="solar:close-circle-bold" />
            Reject
          </MenuItem>
        ) : null}
      </MenuList>
    </CustomPopover>
  );

  return (
    <>
      <TableRow hover tabIndex={-1}>
        <TableCell>
          <Box sx={{ gap: 2, display: 'flex', alignItems: 'center' }}>
            <Avatar alt={row.name} src={row.avatarUrl} />

            <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
              <Link
                component={RouterLink}
                href={detailsHref}
                color="inherit"
                sx={{ cursor: 'pointer' }}
              >
                {row.name}
              </Link>
              {row.email ? (
                <Box component="span" sx={{ color: 'text.disabled' }}>
                  {row.email}
                </Box>
              ) : null}
            </Stack>
          </Box>
        </TableCell>

        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.storeName ?? '—'}</TableCell>

        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.phoneNumber ?? '—'}</TableCell>

        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.sellerType ?? '—'}</TableCell>

        <TableCell>
          <Label variant="soft" color={getStatusColor(row.status)}>
            {statusLabels[row.status] ?? row.status}
          </Label>
        </TableCell>

        <TableCell align="right">
          <IconButton color={menuActions.open ? 'inherit' : 'default'} onClick={menuActions.onOpen}>
            <Iconify icon="eva:more-vertical-fill" />
          </IconButton>
        </TableCell>
      </TableRow>

      {renderMenuActions()}
    </>
  );
}

function getStatusColor(status) {
  if (['approved'].includes(status)) {
    return 'success';
  }

  if (['rejected', 'suspended'].includes(status)) {
    return 'error';
  }

  if (['draft', 'submitted', 'underReview'].includes(status)) {
    return 'warning';
  }

  return 'default';
}
