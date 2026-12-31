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
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { fDateTime } from 'src/utils/format-time';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { CustomPopover } from 'src/components/custom-popover';

import {
  getChangeRequestStatusColor,
  getChangeRequestStatusLabel,
} from 'src/sections/sellers/seller-profile-change-request-utils';

// ----------------------------------------------------------------------

export function SellerProfileChangeRequestTableRow({ row, onApprove, onReject }) {
  const menuActions = usePopover();

  const requestHref = paths.dashboard.sellers.profileChangeRequests.detail(row.id);
  const sellerHref = row.sellerProfileId ? paths.dashboard.sellers.detail(row.sellerProfileId) : null;
  const isPending = row.status === 'pending';

  const renderMenuActions = () => (
    <CustomPopover
      open={menuActions.open}
      anchorEl={menuActions.anchorEl}
      onClose={menuActions.onClose}
      slotProps={{ arrow: { placement: 'right-top' } }}
    >
      <MenuList>
        <MenuItem component={RouterLink} href={requestHref} onClick={menuActions.onClose}>
          <Iconify icon="solar:document-text-bold" />
          View request
        </MenuItem>

        {sellerHref ? (
          <MenuItem component={RouterLink} href={sellerHref} onClick={menuActions.onClose}>
            <Iconify icon="solar:eye-bold" />
            View seller
          </MenuItem>
        ) : null}

        {isPending ? (
          <>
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
          </>
        ) : null}
      </MenuList>
    </CustomPopover>
  );

  return (
    <>
      <TableRow hover tabIndex={-1}>
        <TableCell>
          <Box sx={{ gap: 2, display: 'flex', alignItems: 'center' }}>
            <Avatar alt={row.sellerName} src={row.avatarUrl} />

            <Stack sx={{ typography: 'body2', flex: '1 1 auto', alignItems: 'flex-start' }}>
              <Link
                component={RouterLink}
                href={requestHref}
                color="inherit"
                sx={{ cursor: 'pointer' }}
              >
                {row.sellerName}
              </Link>

              {row.sellerEmail ? (
                <Box component="span" sx={{ color: 'text.disabled' }}>
                  {row.sellerEmail}
                </Box>
              ) : null}
            </Stack>
          </Box>
        </TableCell>

        <TableCell>
          <Stack spacing={0.5}>
            <Typography variant="body2">{row.changesSummary}</Typography>

            {row.fieldChanges.slice(0, 2).map((change) => (
              <Typography key={change.field} variant="caption" sx={{ color: 'text.secondary' }}>
                {change.label}: {change.currentValue} → {change.requestedValue}
              </Typography>
            ))}

            {row.fieldChanges.length > 2 ? (
              <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                +{row.fieldChanges.length - 2} more
              </Typography>
            ) : null}
          </Stack>
        </TableCell>

        <TableCell sx={{ whiteSpace: 'nowrap' }}>
          {row.submittedAt ? fDateTime(row.submittedAt) : '—'}
        </TableCell>

        <TableCell sx={{ whiteSpace: 'nowrap' }}>
          {row.reviewedAt ? fDateTime(row.reviewedAt) : '—'}
        </TableCell>

        <TableCell>
          <Label variant="soft" color={getChangeRequestStatusColor(row.status)}>
            {getChangeRequestStatusLabel(row.status)}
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
