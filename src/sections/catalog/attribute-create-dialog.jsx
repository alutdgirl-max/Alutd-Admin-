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
  useCreateAttributeMutation,
  useUpdateAttributeMutation,
} from 'src/redux/api/attributes-api';

import { toast } from 'src/components/snackbar';

import { getErrorMessage } from 'src/auth/utils/error-message';

const INITIAL_FORM = {
  name: '',
  code: '',
  sortOrder: '',
};

export function AttributeCreateDialog({ open, onClose, attribute = null }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const [createAttribute, { isLoading: isCreating }] = useCreateAttributeMutation();
  const [updateAttribute, { isLoading: isUpdating }] = useUpdateAttributeMutation();
  const isSubmitting = isCreating || isUpdating;

  const isEdit = Boolean(attribute?.id);

  useEffect(() => {
    if (!open) return;

    setForm({
      name: attribute?.name ?? '',
      code: attribute?.code ?? '',
      sortOrder: attribute?.sortOrder ? String(attribute.sortOrder) : '',
    });
    setErrors({});
    setSubmitError('');
  }, [attribute, open]);

  const isDirty = useMemo(
    () => Object.values(form).some((value) => String(value).trim() !== ''),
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
    const trimmedName = form.name.trim();
    const trimmedCode = form.code.trim();
    const trimmedSortOrder = String(form.sortOrder).trim();

    if (!trimmedName) nextErrors.name = 'Attribute name is required.';
    if (!trimmedCode) nextErrors.code = 'Attribute code is required.';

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
    if (!validateForm()) return;

    setSubmitError('');

    const payload = {
      name: form.name.trim(),
      code: form.code.trim(),
      sortOrder: Number(form.sortOrder),
    };

    try {
      if (isEdit) {
        await updateAttribute({ id: attribute.id, ...payload }).unwrap();
        toast.success('Attribute updated successfully!');
      } else {
        await createAttribute(payload).unwrap();
        toast.success('Attribute saved successfully!');
      }

      handleClose();
    } catch (error) {
      const backendErrors = error?.data?.errors ?? {};

      setErrors((currentErrors) => ({
        ...currentErrors,
        name: backendErrors?.name?.[0] ?? currentErrors.name,
        code: backendErrors?.code?.[0] ?? currentErrors.code,
        sortOrder: backendErrors?.sortOrder?.[0] ?? currentErrors.sortOrder,
      }));
      setSubmitError(
        getErrorMessage(error) || `Failed to ${isEdit ? 'update' : 'save'} attribute.`
      );
    }
  };

  return (
    <Dialog fullWidth maxWidth="sm" open={open} onClose={isSubmitting ? undefined : handleClose}>
      <DialogTitle>{isEdit ? 'Edit attribute' : 'Add attribute'}</DialogTitle>

      <DialogContent dividers sx={{ pt: 3 }}>
        <Stack spacing={3}>
          {submitError ? <Alert severity="error">{submitError}</Alert> : null}

          <TextField
            fullWidth
            autoFocus
            label="Attribute name"
            value={form.name}
            onChange={handleChangeField('name')}
            error={Boolean(errors.name)}
            helperText={errors.name}
          />

          <TextField
            fullWidth
            label="Code"
            value={form.code}
            onChange={handleChangeField('code')}
            error={Boolean(errors.code)}
            helperText={errors.code || 'Used to generate the attribute code.'}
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
