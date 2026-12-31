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

import { fDate } from 'src/utils/format-time';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { CustomPopover } from 'src/components/custom-popover';

// ----------------------------------------------------------------------

const STATUS_LABELS = {
  verified: 'Verified',
  in_progress: 'In progress',
  rejected: 'Rejected',
};

const STATUS_COLORS = {
  verified: 'success',
  in_progress: 'warning',
  rejected: 'error',
};

const SELLER_TYPE_LABELS = {
  private_seller: 'Private Seller',
  influencer: 'Influencer',
  consignment_store: 'Consignment Store',
  retailer_boutique: 'Retailer & Boutique',
};

export function SellerVerificationTableRow({ row, onApprove, onReject, onView }) {
  const menuActions = usePopover();

  const detailsHref = paths.dashboard.sellers.verificationDetails(row.id);

  const handleApprove = () => {
    onApprove?.(row.id);
    menuActions.onClose();
  };

  const handleReject = () => {
    onReject?.(row.id);
    menuActions.onClose();
  };

  const handleView = () => {
    onView?.(row.id);
    menuActions.onClose();
  };

  const renderMenuActions = () => (
    <CustomPopover
      open={menuActions.open}
      anchorEl={menuActions.anchorEl}
      onClose={menuActions.onClose}
      slotProps={{ arrow: { placement: 'right-top' } }}
    >
      <MenuList>
        <MenuItem onClick={handleView}>
          <Iconify icon="solar:eye-bold" />
          View
        </MenuItem>

        <MenuItem onClick={handleApprove} sx={{ color: 'success.main' }}>
          <Iconify icon="solar:check-circle-bold" />
          Approve
        </MenuItem>

        <MenuItem onClick={handleReject} sx={{ color: 'error.main' }}>
          <Iconify icon="solar:close-circle-bold" />
          Reject
        </MenuItem>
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

        <TableCell sx={{ whiteSpace: 'nowrap' }}>
          {SELLER_TYPE_LABELS[row.sellerType] ?? row.sellerType}
        </TableCell>

        <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDate(row.applicationDate)}</TableCell>

        <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.country}</TableCell>

        <TableCell>
          <Label variant="soft" color={STATUS_COLORS[row.status] ?? 'default'}>
            {STATUS_LABELS[row.status] ?? row.status}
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
