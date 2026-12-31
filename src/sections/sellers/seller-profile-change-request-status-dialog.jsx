import { useMemo, useState, useEffect } from 'react';

import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { useUpdateSellerProfileChangeRequestStatusMutation } from 'src/redux/api/seller-profile-change-requests-api';

import { toast } from 'src/components/snackbar';

import { getErrorMessage } from 'src/auth/utils/error-message';

import { getChangeRequestFieldChanges } from './seller-profile-change-request-utils';

// ----------------------------------------------------------------------

export function SellerProfileChangeRequestStatusDialog({
  open,
  onClose,
  mode = 'approve',
  request,
  onSuccess,
}) {
  const [reviewNotes, setReviewNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitError, setSubmitError] = useState('');

  const [updateStatus, { isLoading }] = useUpdateSellerProfileChangeRequestStatusMutation();

  const isApprove = mode === 'approve';
  const isReject = mode === 'reject';

  const fieldChanges = useMemo(() => getChangeRequestFieldChanges(request), [request]);

  const dialogTitle = isApprove ? 'Approve profile change request' : 'Reject profile change request';
  const submitLabel = isApprove ? 'Approve' : 'Reject';
  const successMessage = isApprove ? 'Profile change request approved.' : 'Profile change request rejected.';

  useEffect(() => {
    if (!open) {
      return;
    }

    setReviewNotes('');
    setRejectionReason('');
    setSubmitError('');
  }, [open, mode, request?.id]);

  const handleClose = () => {
    if (isLoading) {
      return;
    }
    onClose();
  };

  const handleSubmit = async () => {
    if (!request?.id) {
      setSubmitError('Missing change request. Please reload and try again.');
      return;
    }

    if (isReject && !rejectionReason.trim()) {
      setSubmitError('Rejection reason is required.');
      return;
    }

    setSubmitError('');

    const payload = {
      id: request.id,
      sellerProfileId: request.sellerProfileId,
      status: isApprove ? 'approved' : 'rejected',
    };

    if (isApprove && reviewNotes.trim()) {
      payload.reviewNotes = reviewNotes.trim();
    }

    if (isReject) {
      payload.rejectionReason = rejectionReason.trim();
    }

    try {
      await updateStatus(payload).unwrap();
      toast.success(successMessage);
      onSuccess?.();
      onClose();
    } catch (error) {
      setSubmitError(getErrorMessage(error) || 'Failed to update change request status.');
    }
  };

  return (
    <Dialog fullWidth maxWidth="sm" open={open} onClose={handleClose}>
      <DialogTitle>{dialogTitle}</DialogTitle>

      <DialogContent dividers sx={{ pt: 3 }}>
        <Stack spacing={3}>
          {submitError ? <Alert severity="error">{submitError}</Alert> : null}

          {request ? (
            <Stack spacing={1.5}>
              <Typography variant="subtitle2">Requested changes</Typography>

              {fieldChanges.length ? (
                fieldChanges.map((change) => (
                  <Stack
                    key={change.field}
                    spacing={0.5}
                    sx={{
                      p: 1.5,
                      borderRadius: 1,
                      bgcolor: 'background.neutral',
                    }}
                  >
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {change.label}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.disabled', textDecoration: 'line-through' }}>
                      {change.currentValue || '—'}
                    </Typography>
                    <Typography variant="body2">{change.requestedValue || '—'}</Typography>
                  </Stack>
                ))
              ) : (
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  No field changes found for this request.
                </Typography>
              )}
            </Stack>
          ) : null}

          {isApprove ? (
            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Review notes"
              value={reviewNotes}
              onChange={(event) => setReviewNotes(event.target.value)}
              helperText="Optional notes about this approval."
            />
          ) : (
            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Rejection reason"
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
              error={Boolean(submitError && !rejectionReason.trim())}
              helperText="Required when rejecting a change request."
            />
          )}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button variant="outlined" color="inherit" onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>

        <LoadingButton
          variant="contained"
          color={isReject ? 'error' : 'success'}
          onClick={handleSubmit}
          loading={isLoading}
        >
          {submitLabel}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
}
