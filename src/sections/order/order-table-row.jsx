import { useState } from 'react';
import { useBoolean, usePopover } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import MenuList from '@mui/material/MenuList';
import Collapse from '@mui/material/Collapse';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ListItemText from '@mui/material/ListItemText';

import { RouterLink } from 'src/routes/components';

import { fCurrency } from 'src/utils/format-number';
import { fDate, fTime } from 'src/utils/format-time';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { CustomPopover } from 'src/components/custom-popover';

import { OrderStatusDialog } from './order-status-dialog';

// ----------------------------------------------------------------------

export function OrderTableRow({
  row,
  selected,
  onSelectRow,
  detailsHref,
  showCheckbox = true,
}) {
  const menuActions = usePopover();
  const collapseRow = useBoolean();

  const [statusDialog, setStatusDialog] = useState({
    open: false,
    subOrderId: null,
    currentStatus: '',
    label: '',
  });

  const subOrders = row.subOrders?.length
    ? row.subOrders
    : [
        {
          id: `${row.id}-items`,
          subOrderId: row.orderNumber,
          status: row.status,
          seller: row.seller,
          itemCount: row.items?.length ?? 0,
          amount: row.items?.reduce((sum, item) => sum + (Number(item.finalLineTotal) || 0), 0) ?? 0,
          items: row.items ?? [],
        },
      ];

  const openSubOrderStatusDialog = (subOrder) => {
    setStatusDialog({
      open: true,
      subOrderId: subOrder.subOrderId,
      currentStatus: subOrder.status,
      label: subOrder.subOrderId,
    });
  };

  const closeStatusDialog = () => {
    setStatusDialog((prev) => ({ ...prev, open: false }));
  };

  const renderPrimaryRow = () => (
    <TableRow hover selected={selected}>
      {showCheckbox ? (
        <TableCell padding="checkbox">
          <Checkbox
            checked={selected}
            onClick={onSelectRow}
            slotProps={{
              input: {
                id: `${row.id}-checkbox`,
                'aria-label': `${row.id} checkbox`,
              },
            }}
          />
        </TableCell>
      ) : null}

      <TableCell>
        <Link component={RouterLink} href={detailsHref} color="inherit" underline="always">
          {row.orderNumber}
        </Link>
        {subOrders.length > 1 ? (
          <Typography variant="caption" sx={{ display: 'block', color: 'text.disabled' }}>
            {subOrders.length} sub-orders
          </Typography>
        ) : null}
      </TableCell>

      <TableCell>
        <Box sx={{ gap: 2, display: 'flex', alignItems: 'center' }}>
          <Avatar alt={row.customer.name} src={row.customer.avatarUrl || undefined} />
          <ListItemText
            primary={row.customer.name}
            secondary={row.customer.email}
            slotProps={{
              primary: {
                sx: { typography: 'body2' },
              },
              secondary: {
                sx: { color: 'text.disabled' },
              },
            }}
          />
        </Box>
      </TableCell>

      <TableCell>
        <ListItemText
          primary={fDate(row.createdAt)}
          secondary={fTime(row.createdAt)}
          slotProps={{
            primary: {
              noWrap: true,
              sx: { typography: 'body2' },
            },
            secondary: {
              sx: { mt: 0.5, typography: 'caption' },
            },
          }}
        />
      </TableCell>

      <TableCell align="center"> {row.totalQuantity} </TableCell>

      <TableCell> {fCurrency(row.subtotal)} </TableCell>

      <TableCell align="right" sx={{ px: 1, whiteSpace: 'nowrap' }}>
        <IconButton
          color={collapseRow.value ? 'inherit' : 'default'}
          onClick={collapseRow.onToggle}
          sx={{ ...(collapseRow.value && { bgcolor: 'action.hover' }) }}
        >
          <Iconify icon="eva:arrow-ios-downward-fill" />
        </IconButton>

        <IconButton color={menuActions.open ? 'inherit' : 'default'} onClick={menuActions.onOpen}>
          <Iconify icon="eva:more-vertical-fill" />
        </IconButton>
      </TableCell>
    </TableRow>
  );

  const renderSecondaryRow = () => (
    <TableRow>
      <TableCell sx={{ p: 0, border: 'none' }} colSpan={showCheckbox ? 7 : 6}>
        <Collapse
          in={collapseRow.value}
          timeout="auto"
          unmountOnExit
          sx={{ bgcolor: 'background.neutral' }}
        >
          <Paper sx={{ m: 1.5 }}>
            {subOrders.map((subOrder, index) => (
              <Box key={subOrder.id || subOrder.subOrderId}>
                {index > 0 ? <Divider sx={{ borderStyle: 'dashed' }} /> : null}

                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={1.5}
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                  justifyContent="space-between"
                  sx={{ px: 2, py: 1.5 }}
                >
                  <Stack spacing={0.25}>
                    <Typography variant="subtitle2">{subOrder.subOrderId}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {[
                        subOrder.seller?.storeName || subOrder.seller?.name,
                        `${subOrder.itemCount || subOrder.items?.length || 0} item(s)`,
                        fCurrency(subOrder.amount),
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </Typography>
                  </Stack>

                  <Stack direction="row" spacing={1} alignItems="center">
                    <Label variant="soft" color={getStatusColor(subOrder.status)}>
                      {formatStatusLabel(subOrder.status)}
                    </Label>

                    <Button
                      size="small"
                      color="inherit"
                      variant="soft"
                      startIcon={<Iconify icon="solar:restart-bold" width={16} />}
                      onClick={() => openSubOrderStatusDialog(subOrder)}
                    >
                      Update status
                    </Button>
                  </Stack>
                </Stack>

                {(subOrder.items ?? []).map((item) => (
                  <Box
                    key={item.id}
                    sx={(theme) => ({
                      display: 'flex',
                      alignItems: 'center',
                      p: theme.spacing(1.5, 2, 1.5, 1.5),
                      borderTop: `dashed 1px ${theme.vars.palette.divider}`,
                    })}
                  >
                    <Avatar
                      src={item.coverUrl}
                      variant="rounded"
                      sx={{ width: 48, height: 48, mr: 2 }}
                    />

                    <ListItemText
                      primary={item.name}
                      secondary={[
                        item.sku && `SKU: ${item.sku}`,
                        item.productStatus,
                        (item.seller?.storeName || item.seller?.name) &&
                          `Seller: ${item.seller.storeName || item.seller.name}`,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                      slotProps={{
                        primary: { sx: { typography: 'body2' } },
                        secondary: { sx: { color: 'text.disabled' } },
                      }}
                    />

                    <div>x{item.quantity} </div>

                    <Box sx={{ width: 110, textAlign: 'right' }}>{fCurrency(item.price)}</Box>
                  </Box>
                ))}
              </Box>
            ))}
          </Paper>
        </Collapse>
      </TableCell>
    </TableRow>
  );

  const renderMenuActions = () => (
    <CustomPopover
      open={menuActions.open}
      anchorEl={menuActions.anchorEl}
      onClose={menuActions.onClose}
      slotProps={{ arrow: { placement: 'right-top' } }}
    >
      <MenuList>
        <MenuItem component={RouterLink} href={detailsHref} onClick={() => menuActions.onClose()}>
          <Iconify icon="solar:eye-bold" />
          View
        </MenuItem>
      </MenuList>
    </CustomPopover>
  );

  return (
    <>
      {renderPrimaryRow()}
      {renderSecondaryRow()}
      {renderMenuActions()}

      <OrderStatusDialog
        open={statusDialog.open}
        onClose={closeStatusDialog}
        orderId={row.id}
        subOrderId={statusDialog.subOrderId}
        currentStatus={statusDialog.currentStatus}
        orderNumber={statusDialog.label}
        title="Update Status"
      />
    </>
  );
}

function getStatusColor(status) {
  if (status === 'fulfilled') return 'success';
  if (status === 'confirmed' || status === 'dispatchInProgress') return 'info';
  if (status === 'pendingPayment') return 'warning';
  if (status === 'cancelled' || status === 'refunded' || status === 'failed') return 'error';
  return 'default';
}

function formatStatusLabel(status) {
  if (!status || status === '—') return '—';
  return String(status)
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (char) => char.toUpperCase())
    .trim();
}
