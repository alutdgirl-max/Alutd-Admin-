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

import { useUpdateProductStatusMutation } from 'src/redux/api/products-api';

import { toast } from 'src/components/snackbar';

import { getErrorMessage } from 'src/auth/utils/error-message';

// ----------------------------------------------------------------------

export const PRODUCT_STATUS_OPTIONS = [
  { value: 'published', label: 'Published' },
  { value: 'sold', label: 'Sold' },
  { value: 'archived', label: 'Archived' },
  { value: 'rejected', label: 'Rejected' },
];

export function ProductStatusDialog({ open, onClose, productId, currentStatus, productTitle }) {
  const [status, setStatus] = useState('');
  const [submitError, setSubmitError] = useState('');

  const [updateProductStatus, { isLoading }] = useUpdateProductStatusMutation();

  useEffect(() => {
    if (!open) {
      return;
    }

    const matched = PRODUCT_STATUS_OPTIONS.some((option) => option.value === currentStatus);
    setStatus(matched ? currentStatus : PRODUCT_STATUS_OPTIONS[0].value);
    setSubmitError('');
  }, [open, currentStatus, productId]);

  const handleClose = () => {
    if (isLoading) {
      return;
    }
    onClose();
  };

  const handleSubmit = async () => {
    if (!productId) {
      setSubmitError('Missing product. Please reload and try again.');
      return;
    }

    if (!status) {
      setSubmitError('Please select a status.');
      return;
    }

    setSubmitError('');

    try {
      await updateProductStatus({ id: productId, status }).unwrap();
      const label =
        PRODUCT_STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status;
      toast.success(`Product status updated to ${label}.`);
      onClose();
    } catch (error) {
      setSubmitError(getErrorMessage(error) || 'Failed to update product status.');
    }
  };

  return (
    <Dialog fullWidth maxWidth="sm" open={open} onClose={handleClose}>
      <DialogTitle>
        Update product status{productTitle ? ` · ${productTitle}` : ''}
      </DialogTitle>

      <DialogContent dividers sx={{ pt: 3 }}>
        <Stack spacing={3}>
          {submitError ? <Alert severity="error">{submitError}</Alert> : null}

          <FormControl fullWidth>
            <InputLabel id="product-status-select-label">Status</InputLabel>
            <Select
              labelId="product-status-select-label"
              label="Status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setSubmitError('');
              }}
            >
              {PRODUCT_STATUS_OPTIONS.map((option) => (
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
