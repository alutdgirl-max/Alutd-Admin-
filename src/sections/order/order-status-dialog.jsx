import { useState, useEffect } from 'react';

import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import InputLabel from '@mui/material/InputLabel';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { useUpdateOrderStatusMutation } from 'src/redux/api/orders-api';

import { toast } from 'src/components/snackbar';

import { getErrorMessage } from 'src/auth/utils/error-message';

// ----------------------------------------------------------------------

export const ORDER_STATUS_OPTIONS = [
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'dispatchInProgress', label: 'Dispatch in progress' },
  { value: 'fulfilled', label: 'Fulfilled' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'refunded', label: 'Refunded' },
];

export function OrderStatusDialog({
  open,
  onClose,
  orderId,
  subOrderId = null,
  currentStatus,
  orderNumber,
  title,
}) {
  const [status, setStatus] = useState('');
  const [submitError, setSubmitError] = useState('');

  const [updateOrderStatus, { isLoading }] = useUpdateOrderStatusMutation();

  const isSubOrder = Boolean(subOrderId);
  const dialogTitle = title || 'Update Status';

  useEffect(() => {
    if (!open) {
      return;
    }

    const matched = ORDER_STATUS_OPTIONS.some((option) => option.value === currentStatus);
    setStatus(matched ? currentStatus : ORDER_STATUS_OPTIONS[0].value);
    setSubmitError('');
  }, [open, currentStatus, orderId, subOrderId]);

  const handleClose = () => {
    if (isLoading) {
      return;
    }
    onClose();
  };

  const handleSubmit = async () => {
    if (!orderId) {
      setSubmitError('Missing order. Please reload and try again.');
      return;
    }

    if (!status) {
      setSubmitError('Please select a status.');
      return;
    }

    setSubmitError('');

    try {
      await updateOrderStatus({
        id: orderId,
        status,
        ...(subOrderId ? { subOrderId } : {}),
      }).unwrap();

      toast.success(
        isSubOrder
          ? `Sub-order status updated to ${status}.`
          : `Order status updated to ${status}.`
      );
      onClose();
    } catch (error) {
      setSubmitError(getErrorMessage(error) || 'Failed to update status.');
    }
  };

  return (
    <Dialog fullWidth maxWidth="sm" open={open} onClose={handleClose}>
      <DialogTitle>
        {dialogTitle}
        {orderNumber ? ` · ${orderNumber}` : ''}
      </DialogTitle>

      <DialogContent dividers sx={{ pt: 3 }}>
        <Stack spacing={3}>
          {submitError ? <Alert severity="error">{submitError}</Alert> : null}

          <FormControl fullWidth>
            <InputLabel id="order-status-select-label">Status</InputLabel>
            <Select
              labelId="order-status-select-label"
              label="Status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setSubmitError('');
              }}
            >
              {ORDER_STATUS_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button variant="outlined" color="inherit" onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>

        <LoadingButton variant="contained" onClick={handleSubmit} loading={isLoading}>
          Update status
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
}
