import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { useBoolean } from 'minimal-shared/hooks';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';

import { useUpdateUserPasswordMutation } from 'src/redux/api/users-api';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';

import { useAuthContext } from 'src/auth/hooks';
import { getErrorMessage } from 'src/auth/utils/error-message';

// ----------------------------------------------------------------------

export const ChangePassWordSchema = z
  .object({
    password: z
      .string()
      .min(1, { error: 'Password is required!' })
      .min(6, { error: 'Password must be at least 6 characters!' }),
    confirmPassword: z.string().min(1, { error: 'Confirm password is required!' }),
  })
  .refine((val) => val.password === val.confirmPassword, {
    error: 'Passwords do not match!',
    path: ['confirmPassword'],
  });

// ----------------------------------------------------------------------

export function AccountChangePassword() {
  const showPassword = useBoolean();
  const { user } = useAuthContext();
  const [updateUserPassword] = useUpdateUserPasswordMutation();

  const defaultValues = {
    password: '',
    confirmPassword: '',
  };

  const methods = useForm({
    mode: 'onSubmit',
    resolver: zodResolver(ChangePassWordSchema),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = handleSubmit(async (data) => {
    if (!user?.id) {
      toast.error('Missing user session. Please sign in again.');
      return;
    }

    try {
      await updateUserPassword({
        id: user.id,
        password: data.password,
      }).unwrap();

      reset();
      toast.success('Password updated successfully!');
    } catch (error) {
      console.error(error);
      toast.error(getErrorMessage(error) || 'Failed to update password.');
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
              <Field.Text
                name="password"
                label="New password"
                type={showPassword.value ? 'text' : 'password'}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={showPassword.onToggle} edge="end">
                          <Iconify
                            icon={showPassword.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'}
                          />
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
                helperText={
                  <Box component="span" sx={{ gap: 0.5, display: 'flex', alignItems: 'center' }}>
                    <Iconify icon="solar:info-circle-bold" width={16} /> Password must be minimum
                    6+
                  </Box>
                }
              />

              <Field.Text
                name="confirmPassword"
                type={showPassword.value ? 'text' : 'password'}
                label="Confirm new password"
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={showPassword.onToggle} edge="end">
                          <Iconify
                            icon={showPassword.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'}
                          />
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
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
