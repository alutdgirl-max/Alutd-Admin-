import { useMemo, useState, useEffect } from 'react';

import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import TextField from '@mui/material/TextField';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import FormControlLabel from '@mui/material/FormControlLabel';

import { useCreateTagMutation, useUpdateTagMutation } from 'src/redux/api/tags-api';

import { toast } from 'src/components/snackbar';

import { getErrorMessage } from 'src/auth/utils/error-message';

// ----------------------------------------------------------------------

const INITIAL_FORM = {
  name: '',
  code: '',
  description: '',
  sortOrder: '',
  isActive: true,
};

export function TagCreateDialog({ open, onClose, categoryId, tag = null, defaultSortOrder }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const [createTag, { isLoading: isCreating }] = useCreateTagMutation();
  const [updateTag, { isLoading: isUpdating }] = useUpdateTagMutation();
  const isSubmitting = isCreating || isUpdating;

  const isEdit = Boolean(tag?.id);

  useEffect(() => {
    if (!open) {
      return;
    }

    const initialSortOrder = tag?.sortOrder ?? defaultSortOrder ?? '';

    setForm({
      name: tag?.name ?? '',
      code: tag?.code ?? '',
      description: tag?.description ?? '',
      sortOrder: initialSortOrder === '' ? '' : String(initialSortOrder),
      isActive: tag?.isActive ?? true,
    });
    setErrors({});
    setSubmitError('');
  }, [tag, open, defaultSortOrder]);

  const isDirty = useMemo(
    () =>
      form.name.trim() !== '' ||
      form.code.trim() !== '' ||
      form.description.trim() !== '' ||
      String(form.sortOrder).trim() !== '',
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

  const handleToggleActive = (event) => {
    const { checked } = event.target;
    setForm((currentForm) => ({ ...currentForm, isActive: checked }));
  };

  const validateForm = () => {
    const nextErrors = {};
    const trimmedName = form.name.trim();
    const trimmedCode = form.code.trim();
    const trimmedSortOrder = String(form.sortOrder).trim();

    if (!trimmedName) {
      nextErrors.name = 'Tag name is required.';
    }

    if (!trimmedCode) {
      nextErrors.code = 'Tag code is required.';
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
      description: form.description.trim(),
      sortOrder: Number(form.sortOrder),
      isActive: form.isActive,
    };

    try {
      if (isEdit) {
        await updateTag({ categoryId, tagId: tag.id, ...payload }).unwrap();
        toast.success('Tag updated successfully!');
      } else {
        await createTag({ categoryId, ...payload }).unwrap();
        toast.success('Tag saved successfully!');
      }

      handleClose();
    } catch (error) {
      const backendErrors = error?.data?.errors ?? {};

      setErrors((currentErrors) => ({
        ...currentErrors,
        name: backendErrors?.name?.[0] ?? currentErrors.name,
        code: backendErrors?.code?.[0] ?? currentErrors.code,
        description: backendErrors?.description?.[0] ?? currentErrors.description,
        sortOrder: backendErrors?.sortOrder?.[0] ?? currentErrors.sortOrder,
      }));
      setSubmitError(getErrorMessage(error) || `Failed to ${isEdit ? 'update' : 'save'} tag.`);
    }
  };

  return (
    <Dialog fullWidth maxWidth="sm" open={open} onClose={isSubmitting ? undefined : handleClose}>
      <DialogTitle>{isEdit ? 'Edit tag' : 'Add tag'}</DialogTitle>

      <DialogContent dividers sx={{ pt: 3 }}>
        <Stack spacing={3}>
          {submitError ? <Alert severity="error">{submitError}</Alert> : null}

          <TextField
            fullWidth
            autoFocus
            label="Tag name"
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
            helperText={errors.code || 'Used to generate the tag code/slug.'}
          />

          <TextField
            fullWidth
            multiline
            minRows={2}
            label="Description"
            value={form.description}
            onChange={handleChangeField('description')}
            error={Boolean(errors.description)}
            helperText={errors.description || 'Short, human-readable description of the tag.'}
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

          <FormControlLabel
            control={<Switch checked={form.isActive} onChange={handleToggleActive} />}
            label="Active"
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
          disabled={!isEdit && !isDirty}
        >
          {isEdit ? 'Update' : 'Save'}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
}
