import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { isValidPhoneNumber } from 'react-phone-number-input/input';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';

import { useUpdateUserMutation } from 'src/redux/api/users-api';

import { toast } from 'src/components/snackbar';
import { Form, Field, schemaUtils } from 'src/components/hook-form';

import { useAuthContext } from 'src/auth/hooks';
import { getErrorMessage } from 'src/auth/utils/error-message';

// ----------------------------------------------------------------------

export const UpdateUserSchema = z.object({
  fullName: z.string().min(1, { error: 'Name is required!' }),
  email: schemaUtils.email(),
  phoneNumber: z
    .string()
    .nullable()
    .optional()
    .refine((value) => !value || isValidPhoneNumber(value), {
      error: 'Invalid phone number!',
    }),
});

// ----------------------------------------------------------------------

export function AccountGeneral() {
  const { user, checkUserSession } = useAuthContext();
  const [updateUser] = useUpdateUserMutation();

  const methods = useForm({
    mode: 'onSubmit',
    resolver: zodResolver(UpdateUserSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phoneNumber: '',
    },
    values: {
      fullName: user?.displayName ?? user?.fullName ?? '',
      email: user?.email ?? '',
      phoneNumber: user?.phoneNumber ?? '',
    },
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = handleSubmit(async (data) => {
    if (!user?.id) {
      toast.error('Missing user session. Please sign in again.');
      return;
    }

    try {
      await updateUser({
        id: user.id,
        fullName: data.fullName,
        email: data.email,
        ...(data.phoneNumber ? { phoneNumber: data.phoneNumber } : { phoneNumber: null }),
      }).unwrap();

      await checkUserSession?.();
      toast.success('Update success!');
    } catch (error) {
      console.error(error);
      toast.error(
        error?.status === 409
          ? 'This email is already in use.'
          : getErrorMessage(error) || 'Failed to update account.'
      );
    }
  });

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 12 }} sx={{ display: 'flex', justifyContent: 'flex-start' }}>
          <Card sx={{ p: 3, width: 1, maxWidth: 480 }}>
            <Box
              sx={{
                rowGap: 3,
                display: 'grid',
                gridTemplateColumns: '1fr',
              }}
            >
              <Field.Text name="fullName" label="Full name" />
              <Field.Text name="email" label="Email address" />
              <Field.Phone
                name="phoneNumber"
                label="Phone number (optional)"
                defaultCountry="US"
              />
            </Box>

            <Stack sx={{ mt: 3 }}>
              <Button type="submit" variant="contained" loading={isSubmitting} fullWidth>
                Save changes
              </Button>
            </Stack>
          </Card>
        </Grid>
      </Grid>
    </Form>
  );
}
