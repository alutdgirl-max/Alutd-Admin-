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

import { useCreateAttributeValuesMutation } from 'src/redux/api/attribute-values-api';

import { toast } from 'src/components/snackbar';

import { getErrorMessage } from 'src/auth/utils/error-message';

// ----------------------------------------------------------------------

function parseValuesInput(input, startSortOrder) {
  const lines = input
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.map((value, index) => ({
    value,
    sortOrder: startSortOrder + index,
  }));
}

export function AttributeValueBulkCreateDialog({
  open,
  onClose,
  attributeId,
  defaultStartSortOrder = 1,
}) {
  const [valuesInput, setValuesInput] = useState('');
  const [startSortOrder, setStartSortOrder] = useState(String(defaultStartSortOrder));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const [createAttributeValues, { isLoading: isSubmitting }] = useCreateAttributeValuesMutation();

  useEffect(() => {
    if (!open) {
      return;
    }

    setValuesInput('');
    setStartSortOrder(String(defaultStartSortOrder));
    setErrors({});
    setSubmitError('');
  }, [open, defaultStartSortOrder]);

  const parsedValues = useMemo(() => {
    const trimmedStart = String(startSortOrder).trim();
    const start = trimmedStart ? Number(trimmedStart) : NaN;

    if (!valuesInput.trim() || !trimmedStart || Number.isNaN(start) || start < 1) {
      return [];
    }

    return parseValuesInput(valuesInput, start);
  }, [startSortOrder, valuesInput]);

  const handleClose = () => {
    onClose();
  };

  const validateForm = () => {
    const nextErrors = {};
    const trimmedStart = String(startSortOrder).trim();

    if (!valuesInput.trim()) {
      nextErrors.valuesInput = 'Enter at least one value.';
    }

    if (!trimmedStart) {
      nextErrors.startSortOrder = 'Start sort order is required.';
    } else if (!/^\d+$/.test(trimmedStart)) {
      nextErrors.startSortOrder = 'Start sort order must be a whole number.';
    } else if (Number(trimmedStart) < 1) {
      nextErrors.startSortOrder = 'Start sort order must be at least 1.';
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async () => {
    if (!attributeId) {
      setSubmitError('Missing attribute. Please reload and try again.');
      return;
    }

    if (!validateForm()) {
      return;
    }

    setSubmitError('');

    try {
      await createAttributeValues({
        attributeId,
        values: parsedValues,
      }).unwrap();

      toast.success(`${parsedValues.length} value${parsedValues.length === 1 ? '' : 's'} saved successfully!`);
      handleClose();
    } catch (error) {
      setSubmitError(getErrorMessage(error) || 'Failed to save values.');
    }
  };

  return (
    <Dialog fullWidth maxWidth="sm" open={open} onClose={isSubmitting ? undefined : handleClose}>
      <DialogTitle>Bulk add values</DialogTitle>

      <DialogContent dividers sx={{ pt: 3 }}>
        <Stack spacing={3}>
          {submitError ? <Alert severity="error">{submitError}</Alert> : null}

          <TextField
            fullWidth
            multiline
            minRows={6}
            autoFocus
            label="Values"
            placeholder={'Black\nWhite\nRed'}
            value={valuesInput}
            onChange={(event) => {
              setValuesInput(event.target.value);
              if (errors.valuesInput) {
                setErrors((current) => ({ ...current, valuesInput: undefined }));
              }
              if (submitError) {
                setSubmitError('');
              }
            }}
            error={Boolean(errors.valuesInput)}
            helperText={errors.valuesInput || 'Enter one value per line.'}
          />

          <TextField
            fullWidth
            label="Start sort order"
            type="number"
            value={startSortOrder}
            onChange={(event) => {
              setStartSortOrder(event.target.value);
              if (errors.startSortOrder) {
                setErrors((current) => ({ ...current, startSortOrder: undefined }));
              }
            }}
            error={Boolean(errors.startSortOrder)}
            helperText={
              errors.startSortOrder ||
              'Sort order increments by 1 for each line (e.g. start 1 → 1, 2, 3…).'
            }
            inputProps={{ min: 1, step: 1 }}
          />

          {parsedValues.length > 0 ? (
            <Typography variant="body2" color="text.secondary">
              {parsedValues.length} value{parsedValues.length === 1 ? '' : 's'} ready to upload.
            </Typography>
          ) : null}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button variant="outlined" color="inherit" onClick={handleClose} disabled={isSubmitting}>
          Cancel
        </Button>

        <LoadingButton
          variant="contained"
          onClick={handleSave}
          loading={isSubmitting}
          disabled={!parsedValues.length}
        >
          Upload {parsedValues.length ? parsedValues.length : ''} value
          {parsedValues.length === 1 ? '' : 's'}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
}
