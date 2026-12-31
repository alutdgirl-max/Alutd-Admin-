import { useMemo, useState, useEffect } from 'react';

import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import TextField from '@mui/material/TextField';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import {
  useUpdateAttributeValueMutation,
  useCreateAttributeValuesMutation,
} from 'src/redux/api/attribute-values-api';

import { toast } from 'src/components/snackbar';

import { getErrorMessage } from 'src/auth/utils/error-message';

// ----------------------------------------------------------------------

const INITIAL_FORM = {
  value: '',
  sortOrder: '',
};

export function AttributeValueCreateDialog({ open, onClose, attributeId, attributeValue = null }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const [createAttributeValues, { isLoading: isCreating }] = useCreateAttributeValuesMutation();
  const [updateAttributeValue, { isLoading: isUpdating }] = useUpdateAttributeValueMutation();
  const isSubmitting = isCreating || isUpdating;

  const isEdit = Boolean(attributeValue?.id);

  useEffect(() => {
    if (!open) {
      return;
    }

    setForm({
      value: attributeValue?.value ?? '',
      sortOrder: attributeValue?.sortOrder ? String(attributeValue.sortOrder) : '',
    });
    setErrors({});
    setSubmitError('');
  }, [attributeValue, open]);

  const isDirty = useMemo(
    () => Object.values(form).some((field) => String(field).trim() !== ''),
    [form]
  );

  const resetDialog = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setSubmitError('');
  };

  const handleClose = () => {
    resetDialog();
    onClose();
  };

  const handleChangeField = (field) => (event) => {
    const { value } = event.target;

    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));

    if (errors[field]) {
      setErrors((currentErrors) => ({
        ...currentErrors,
        [field]: undefined,
      }));
    }

    if (submitError) {
      setSubmitError('');
    }
  };

  const validateForm = () => {
    const nextErrors = {};
    const trimmedValue = form.value.trim();
    const trimmedSortOrder = String(form.sortOrder).trim();

    if (!trimmedValue) {
      nextErrors.value = 'Value is required.';
    }

    if (!trimmedSortOrder) {
      nextErrors.sortOrder = 'Sort order is required.';
    } else if (!/^\d+$/.test(trimmedSortOrder)) {
      nextErrors.sortOrder = 'Sort order must be a whole number.';
    } else if (Number(trimmedSortOrder) < 1) {
      nextErrors.sortOrder = 'Sort order must be at least 1.';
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

    const payload = {
      value: form.value.trim(),
      sortOrder: Number(form.sortOrder),
    };

    try {
      if (isEdit) {
        await updateAttributeValue({
          attributeId,
          valueId: attributeValue.id,
          ...payload,
        }).unwrap();
        toast.success('Value updated successfully!');
      } else {
        await createAttributeValues({
          attributeId,
          values: [payload],
        }).unwrap();
        toast.success('Value saved successfully!');
      }

      handleClose();
    } catch (error) {
      const backendErrors = error?.data?.errors ?? {};

      setErrors((currentErrors) => ({
        ...currentErrors,
        value: backendErrors?.value?.[0] ?? currentErrors.value,
        sortOrder: backendErrors?.sortOrder?.[0] ?? currentErrors.sortOrder,
      }));
      setSubmitError(
        getErrorMessage(error) || `Failed to ${isEdit ? 'update' : 'save'} value.`
      );
    }
  };

  return (
    <Dialog fullWidth maxWidth="sm" open={open} onClose={isSubmitting ? undefined : handleClose}>
      <DialogTitle>{isEdit ? 'Edit value' : 'Add value'}</DialogTitle>

      <DialogContent dividers sx={{ pt: 3 }}>
        <Stack spacing={3}>
          {submitError ? <Alert severity="error">{submitError}</Alert> : null}

          <TextField
            fullWidth
            autoFocus
            label="Value"
            value={form.value}
            onChange={handleChangeField('value')}
            error={Boolean(errors.value)}
            helperText={errors.value}
          />

          <TextField
            fullWidth
            label="Sort order"
            type="number"
            value={form.sortOrder}
            onChange={handleChangeField('sortOrder')}
            error={Boolean(errors.sortOrder)}
            helperText={errors.sortOrder}
            inputProps={{ min: 1, step: 1 }}
          />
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
          disabled={!isDirty}
        >
          {isEdit ? 'Update' : 'Save'}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
}
