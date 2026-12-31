import { useMemo, useState, useEffect } from 'react';

import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import InputLabel from '@mui/material/InputLabel';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { useUpdateSellerProfileStatusMutation } from 'src/redux/api/seller-profiles-api';

import { toast } from 'src/components/snackbar';

import { getErrorMessage } from 'src/auth/utils/error-message';

// ----------------------------------------------------------------------

export function SellerStatusDialog({
  open,
  onClose,
  mode = 'update',
  profileId,
  currentStatus,
  statuses = [],
  onSuccess,
}) {
  const [selectedStatus, setSelectedStatus] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitError, setSubmitError] = useState('');

  const [updateStatus, { isLoading }] = useUpdateSellerProfileStatusMutation();

  const isApprove = mode === 'approve';
  const isReject = mode === 'reject';
  const isUpdate = mode === 'update';

  const targetStatus = useMemo(() => {
    if (isApprove) {
      const matched = statuses.find((item) => item.code === 'approved');
      return matched?.code ?? 'approved';
    }

    if (isReject) {
      const matched = statuses.find((item) => item.code === 'rejected');
      return matched?.code ?? 'rejected';
    }

    return selectedStatus;
  }, [isApprove, isReject, selectedStatus, statuses]);

  const requiresRejectionReason = targetStatus === 'rejected';

  const dialogTitle = useMemo(() => {
    if (isApprove) {
      return 'Approve seller';
    }

    if (isReject) {
      return 'Reject seller';
    }

    return 'Update seller status';
  }, [isApprove, isReject]);

  const submitLabel = useMemo(() => {
    if (isApprove) {
      return 'Approve';
    }

    if (isReject) {
      return 'Reject';
    }

    return 'Update status';
  }, [isApprove, isReject]);

  const successMessage = useMemo(() => {
    if (isApprove) {
      return 'Seller approved.';
    }

    if (isReject) {
      return 'Seller rejected.';
    }

    const statusName = statuses.find((item) => item.code === targetStatus)?.name ?? targetStatus;
    return `Seller status updated to ${statusName}.`;
  }, [isApprove, isReject, statuses, targetStatus]);

  useEffect(() => {
    if (!open) {
      return;
    }

    setReviewNotes('');
    setRejectionReason('');
    setSubmitError('');

    if (isApprove) {
      setSelectedStatus('approved');
      return;
    }

    if (isReject) {
      setSelectedStatus('rejected');
      return;
    }

    setSelectedStatus(currentStatus ?? statuses[0]?.code ?? '');
  }, [open, mode, profileId, currentStatus, isApprove, isReject, statuses]);

  const handleClose = () => {
    if (isLoading) {
      return;
    }
    onClose();
  };

  const handleSubmit = async () => {
    if (!profileId) {
      setSubmitError('Missing seller profile. Please reload and try again.');
      return;
    }

    if (!targetStatus) {
      setSubmitError('Please select a status.');
      return;
    }

    if (requiresRejectionReason && !rejectionReason.trim()) {
      setSubmitError('Rejection reason is required when setting status to rejected.');
      return;
    }

    setSubmitError('');

    const payload = { status: targetStatus };

    if (reviewNotes.trim()) {
      payload.reviewNotes = reviewNotes.trim();
    }

    if (requiresRejectionReason) {
      payload.rejectionReason = rejectionReason.trim();
    }

    try {
      await updateStatus({ id: profileId, ...payload }).unwrap();
      toast.success(successMessage);
      onSuccess?.();
      onClose();
    } catch (error) {
      setSubmitError(getErrorMessage(error) || 'Failed to update seller status.');
    }
  };

  return (
    <Dialog fullWidth maxWidth="sm" open={open} onClose={handleClose}>
      <DialogTitle>{dialogTitle}</DialogTitle>

      <DialogContent dividers sx={{ pt: 3 }}>
        <Stack spacing={3}>
          {submitError ? <Alert severity="error">{submitError}</Alert> : null}

          {isUpdate ? (
            <FormControl fullWidth>
              <InputLabel id="seller-status-select-label">Status</InputLabel>
              <Select
                labelId="seller-status-select-label"
                label="Status"
                value={selectedStatus}
                onChange={(event) => setSelectedStatus(event.target.value)}
              >
                {statuses.map((item) => (
                  <MenuItem key={item.code} value={item.code}>
                    {item.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          ) : null}

          <TextField
            fullWidth
            multiline
            minRows={3}
            label="Review notes"
            value={reviewNotes}
            onChange={(event) => setReviewNotes(event.target.value)}
            helperText="Optional notes about this decision."
          />

          {requiresRejectionReason ? (
            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Rejection reason"
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
              error={Boolean(submitError && !rejectionReason.trim())}
              helperText="Required when rejecting a seller."
            />
          ) : null}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button variant="outlined" color="inherit" onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>

        <LoadingButton
          variant="contained"
          color={isReject || requiresRejectionReason ? 'error' : isApprove ? 'success' : 'primary'}
          onClick={handleSubmit}
          loading={isLoading}
        >
          {submitLabel}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
}
