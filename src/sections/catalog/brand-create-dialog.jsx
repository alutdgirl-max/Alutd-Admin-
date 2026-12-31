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

import { useCreateBrandMutation, useUpdateBrandMutation } from 'src/redux/api/brands-api';

import { toast } from 'src/components/snackbar';

import { getErrorMessage } from 'src/auth/utils/error-message';

const INITIAL_FORM = {
  name: '',
  code: '',
  sortOrder: '',
};

export function BrandCreateDialog({ open, onClose, brand = null }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const [createBrand, { isLoading: isCreating }] = useCreateBrandMutation();
  const [updateBrand, { isLoading: isUpdating }] = useUpdateBrandMutation();
  const isSubmitting = isCreating || isUpdating;

  const isEdit = Boolean(brand?.id);

  useEffect(() => {
    if (!open) return;

    setForm({
      name: brand?.name ?? '',
      code: brand?.code ?? '',
      sortOrder: brand?.sortOrder ? String(brand.sortOrder) : '',
    });
    setErrors({});
    setSubmitError('');
  }, [brand, open]);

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

    if (!trimmedName) nextErrors.name = 'Brand name is required.';
    if (!trimmedCode) nextErrors.code = 'Brand code is required.';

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
        await updateBrand({ id: brand.id, ...payload }).unwrap();
        toast.success('Brand updated successfully!');
      } else {
        await createBrand(payload).unwrap();
        toast.success('Brand saved successfully!');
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
      setSubmitError(getErrorMessage(error) || `Failed to ${isEdit ? 'update' : 'save'} brand.`);
    }
  };

  return (
    <Dialog fullWidth maxWidth="sm" open={open} onClose={isSubmitting ? undefined : handleClose}>
      <DialogTitle>{isEdit ? 'Edit brand' : 'Add brand'}</DialogTitle>

      <DialogContent dividers sx={{ pt: 3 }}>
        <Stack spacing={3}>
          {submitError ? <Alert severity="error">{submitError}</Alert> : null}

          <TextField
            fullWidth
            autoFocus
            label="Brand name"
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
            helperText={errors.code || 'Used to generate the brand code/slug.'}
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
