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
  useCreateSubcategoryMutation,
  useUpdateSubcategoryMutation,
} from 'src/redux/api/subcategories-api';

import { toast } from 'src/components/snackbar';

import { getErrorMessage } from 'src/auth/utils/error-message';

// ----------------------------------------------------------------------

const INITIAL_FORM = {
  name: '',
  code: '',
};

export function SubcategoryCreateDialog({ open, onClose, categoryId, subcategory = null }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const [createSubcategory, { isLoading: isCreating }] = useCreateSubcategoryMutation();
  const [updateSubcategory, { isLoading: isUpdating }] = useUpdateSubcategoryMutation();
  const isSubmitting = isCreating || isUpdating;

  const isEdit = Boolean(subcategory?.id);

  useEffect(() => {
    if (!open) {
      return;
    }

    setForm({
      name: subcategory?.name ?? '',
      code: subcategory?.slug ?? subcategory?.code ?? '',
    });
    setErrors({});
    setSubmitError('');
  }, [subcategory, open]);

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

    if (!trimmedName) {
      nextErrors.name = 'Subcategory name is required.';
    }

    if (!trimmedCode) {
      nextErrors.code = 'Subcategory code is required.';
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async () => {
    if (!categoryId) {
      setSubmitError('Missing parent category. Please reload and try again.');
      return;
    }

    if (!validateForm()) {
      return;
    }

    setSubmitError('');

    const payload = {
      name: form.name.trim(),
      code: form.code.trim(),
    };

    try {
      if (isEdit) {
        await updateSubcategory({ categoryId, id: subcategory.id, ...payload }).unwrap();
        toast.success('Subcategory updated successfully!');
      } else {
        await createSubcategory({ categoryId, ...payload }).unwrap();
        toast.success('Subcategory saved successfully!');
      }

      handleClose();
    } catch (error) {
      const backendErrors = error?.data?.errors ?? {};

      setErrors((currentErrors) => ({
        ...currentErrors,
        name: backendErrors?.name?.[0] ?? currentErrors.name,
        code: backendErrors?.code?.[0] ?? currentErrors.code,
      }));
      setSubmitError(
        getErrorMessage(error) || `Failed to ${isEdit ? 'update' : 'save'} subcategory.`
      );
    }
  };

  return (
    <Dialog fullWidth maxWidth="sm" open={open} onClose={isSubmitting ? undefined : handleClose}>
      <DialogTitle>{isEdit ? 'Edit subcategory' : 'Add subcategory'}</DialogTitle>

      <DialogContent dividers sx={{ pt: 3 }}>
        <Stack spacing={3}>
          {submitError ? <Alert severity="error">{submitError}</Alert> : null}

          <TextField
            fullWidth
            autoFocus
            label="Subcategory name"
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
            helperText={errors.code || 'Used to generate the subcategory code/slug.'}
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
