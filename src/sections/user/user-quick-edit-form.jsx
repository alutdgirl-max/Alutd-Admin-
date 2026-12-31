import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { isValidPhoneNumber } from 'react-phone-number-input/input';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { useUpdateUserMutation } from 'src/redux/api/users-api';

import { toast } from 'src/components/snackbar';
import { Form, Field, schemaUtils } from 'src/components/hook-form';

import { getErrorMessage } from 'src/auth/utils/error-message';

// ----------------------------------------------------------------------

export const UserQuickEditSchema = z.object({
  name: z.string().min(1, { error: 'Name is required!' }),
  email: schemaUtils.email(),
  phoneNumber: z
    .string()
    .nullable()
    .optional()
    .refine((value) => !value || value === '-' || isValidPhoneNumber(value), {
      error: 'Invalid phone number!',
    }),
});

// ----------------------------------------------------------------------

export function UserQuickEditForm({ currentUser, open, onClose }) {
  const [updateUser] = useUpdateUserMutation();

  const defaultValues = {
    name: '',
    email: '',
    phoneNumber: '',
  };

  const methods = useForm({
    mode: 'all',
    resolver: zodResolver(UserQuickEditSchema),
    defaultValues,
    values: {
      name: currentUser?.name ?? '',
      email: currentUser?.email ?? '',
      phoneNumber:
        currentUser?.phoneNumber && currentUser.phoneNumber !== '-'
          ? currentUser.phoneNumber
          : '',
    },
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = handleSubmit(async (data) => {
    try {
      await updateUser({
        id: currentUser.id,
        fullName: data.name,
        email: data.email,
        ...(data.phoneNumber ? { phoneNumber: data.phoneNumber } : { phoneNumber: null }),
      }).unwrap();

      toast.success('Update success!');
      onClose();
    } catch (error) {
      console.error(error);
      toast.error(
        error?.status === 409
          ? 'This email is already in use.'
          : getErrorMessage(error) || 'Failed to update user.'
      );
    }
  });

  return (
    <Dialog
      fullWidth
      maxWidth={false}
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: { maxWidth: 480 },
        },
      }}
    >
      <DialogTitle>Quick update</DialogTitle>

      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          <Box
            sx={{
              rowGap: 3,
              columnGap: 2,
              display: 'grid',
              gridTemplateColumns: '1fr',
              pt: 1,
            }}
          >
            <Field.Text name="name" label="Full name" />
            <Field.Text name="email" label="Email address" />
            <Field.Phone name="phoneNumber" label="Phone number (optional)" />
          </Box>
        </DialogContent>

        <DialogActions>
          <Button variant="outlined" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" loading={isSubmitting}>
            Update
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
