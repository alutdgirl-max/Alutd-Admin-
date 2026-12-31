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
import FormHelperText from '@mui/material/FormHelperText';

import {
  useCreateFashionStyleMutation,
  useUpdateFashionStyleMutation,
} from 'src/redux/api/fashion-styles-api';

import { toast } from 'src/components/snackbar';
import { UploadAvatar } from 'src/components/upload';

import { getErrorMessage } from 'src/auth/utils/error-message';

const INITIAL_FORM = {
  name: '',
  code: '',
  sortOrder: '',
};

export function FashionStyleCreateDialog({ open, onClose, fashionStyle = null }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [image, setImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const [createFashionStyle, { isLoading: isCreating }] = useCreateFashionStyleMutation();
  const [updateFashionStyle, { isLoading: isUpdating }] = useUpdateFashionStyleMutation();
  const isSubmitting = isCreating || isUpdating;

  const isEdit = Boolean(fashionStyle?.id);

  useEffect(() => {
    if (!open) return;

    setForm({
      name: fashionStyle?.name ?? '',
      code: fashionStyle?.code ?? '',
      sortOrder: fashionStyle?.sortOrder ? String(fashionStyle.sortOrder) : '',
    });
    setImage(fashionStyle?.imageUrl ?? null);
    setErrors({});
    setSubmitError('');
  }, [fashionStyle, open]);

  const isDirty = useMemo(
    () =>
      Object.values(form).some((value) => String(value).trim() !== '') ||
      Boolean(image),
    [form, image]
  );

  const resetDialog = () => {
    setForm(INITIAL_FORM);
    setImage(null);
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
  };

  const handleDrop = (acceptedFiles) => {
    const file = acceptedFiles?.[0];

    if (!file) return;

    setImage(file);
    setErrors((currentErrors) => ({
      ...currentErrors,
      image: undefined,
    }));
    setSubmitError('');
  };

  const validateForm = () => {
    const nextErrors = {};
    const trimmedName = form.name.trim();
    const trimmedCode = form.code.trim();
    const trimmedSortOrder = String(form.sortOrder).trim();

    if (!trimmedName) nextErrors.name = 'Fashion style name is required.';
    if (!trimmedCode) nextErrors.code = 'Fashion style code is required.';

    if (!trimmedSortOrder) {
      nextErrors.sortOrder = 'Sort order is required.';
    } else if (!/^\d+$/.test(trimmedSortOrder)) {
      nextErrors.sortOrder = 'Sort order must be a whole number.';
    } else if (Number(trimmedSortOrder) < 1) {
      nextErrors.sortOrder = 'Sort order must be at least 1.';
    }

    if (!image) {
      nextErrors.image = 'Fashion style image is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setSubmitError('');

    const formData = new FormData();
    formData.append('name', form.name.trim());
    formData.append('code', form.code.trim());
    formData.append('sortOrder', String(Number(form.sortOrder)));

    if (image instanceof File) {
      formData.append('image', image);
    }

    try {
      if (isEdit) {
        await updateFashionStyle({ id: fashionStyle.id, formData }).unwrap();
        toast.success('Fashion style updated successfully!');
      } else {
        await createFashionStyle(formData).unwrap();
        toast.success('Fashion style saved successfully!');
      }

      handleClose();
    } catch (error) {
      const backendErrors = error?.data?.errors ?? {};

      setErrors((currentErrors) => ({
        ...currentErrors,
        name: backendErrors?.name?.[0] ?? currentErrors.name,
        code: backendErrors?.code?.[0] ?? currentErrors.code,
        sortOrder: backendErrors?.sortOrder?.[0] ?? currentErrors.sortOrder,
        image: backendErrors?.image?.[0] ?? currentErrors.image,
      }));
      setSubmitError(
        getErrorMessage(error) || `Failed to ${isEdit ? 'update' : 'save'} fashion style.`
      );
    }
  };

  return (
    <Dialog fullWidth maxWidth="sm" open={open} onClose={isSubmitting ? undefined : handleClose}>
      <DialogTitle>{isEdit ? 'Edit fashion style' : 'Add fashion style'}</DialogTitle>

      <DialogContent dividers sx={{ pt: 3 }}>
        <Stack spacing={3}>
          {submitError ? <Alert severity="error">{submitError}</Alert> : null}

          <Stack spacing={1}>
            <UploadAvatar value={image} onDropAccepted={handleDrop} />
            {errors.image ? <FormHelperText error>{errors.image}</FormHelperText> : null}
          </Stack>

          <TextField
            fullWidth
            autoFocus
            label="Fashion style name"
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
            helperText={errors.code || 'Used to generate the fashion style code.'}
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
