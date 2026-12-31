import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import Checkbox from '@mui/material/Checkbox';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { fCurrency } from 'src/utils/format-number';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export function SellerPayoutTableRow({ row, selected, onSelectRow, onPendingPayouts }) {
  const hasDuePayouts =
    (Number(row.pendingAmount) || 0) > 0 || (Number(row.failedAmount) || 0) > 0;

  return (
    <TableRow hover selected={selected}>
      <TableCell padding="checkbox">
        <Checkbox
          checked={selected}
          onChange={onSelectRow}
          slotProps={{
            input: {
              id: `seller-payout-row-${row.id}`,
              'aria-label': `Select ${row.name}`,
            },
          }}
        />
      </TableCell>

      <TableCell>
        <Box sx={{ gap: 2, display: 'flex', alignItems: 'center' }}>
          <Avatar alt={row.name} src={row.avatarUrl} />

          <Stack sx={{ typography: 'body2', alignItems: 'flex-start' }}>
            <Typography variant="subtitle2">{row.name}</Typography>
            {row.phoneNumber ? (
              <Box component="span" sx={{ color: 'text.secondary' }}>
                {row.phoneNumber}
              </Box>
            ) : null}
            {row.email ? (
              <Box component="span" sx={{ color: 'text.disabled' }}>
                {row.email}
              </Box>
            ) : null}
          </Stack>
        </Box>
      </TableCell>

      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
        {fCurrency(row.totalPayable) || '$0'}
      </TableCell>

      <TableCell align="right" sx={{ whiteSpace: 'nowrap', color: 'success.main' }}>
        {fCurrency(row.paidAmount) || '$0'}
      </TableCell>

      <TableCell align="right" sx={{ whiteSpace: 'nowrap', color: 'warning.main' }}>
        {fCurrency(row.pendingAmount) || '$0'}
      </TableCell>

      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
        {fCurrency(row.commission) || '$0'}
      </TableCell>

      <TableCell align="right">
        <Tooltip title="Pending payouts" placement="top" arrow>
          <span>
            <IconButton
              color="warning"
              disabled={!hasDuePayouts}
              onClick={() => onPendingPayouts?.(row)}
            >
              <Iconify icon="solar:wad-of-money-bold" />
            </IconButton>
          </span>
        </Tooltip>
      </TableCell>
    </TableRow>
  );
}
