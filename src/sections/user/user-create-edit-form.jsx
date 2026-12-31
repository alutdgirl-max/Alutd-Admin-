import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { useBoolean } from 'minimal-shared/hooks';
import { zodResolver } from '@hookform/resolvers/zod';
import { isValidPhoneNumber } from 'react-phone-number-input/input';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';

import { paths } from 'src/routes/paths';
import { useRouter, usePathname } from 'src/routes/hooks';

import {
  useCreateUserMutation,
  useUpdateUserMutation,
  useUpdateUserStatusMutation,
} from 'src/redux/api/users-api';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Form, Field, schemaUtils } from 'src/components/hook-form';

import { getErrorMessage } from 'src/auth/utils/error-message';

// ----------------------------------------------------------------------

export const UserCreateSchema = z.object({
  fullName: z.string().min(1, { error: 'Name is required!' }),
  email: schemaUtils.email(),
  password: z
    .string()
    .min(1, { error: 'Password is required!' })
    .min(6, { error: 'Password must be at least 6 characters!' }),
  phoneNumber: z
    .string()
    .nullable()
    .optional()
    .refine((value) => !value || isValidPhoneNumber(value), {
      error: 'Invalid phone number!',
    }),
});

const UserEditSchema = z.object({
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

const USER_CREATE_DEFAULT_VALUES = {
  fullName: '',
  email: '',
  password: '',
  phoneNumber: '',
};

const USER_EDIT_DEFAULT_VALUES = {
  fullName: '',
  email: '',
  phoneNumber: '',
};

// ----------------------------------------------------------------------

export function UserCreateEditForm({ currentUser }) {
  const router = useRouter();
  const pathname = usePathname();
  const showPassword = useBoolean();
  const [createUser] = useCreateUserMutation();
  const [updateUser] = useUpdateUserMutation();
  const [updateUserStatus] = useUpdateUserStatusMutation();

  const isUserCreate = !currentUser && pathname === paths.dashboard.user.new;
  const isUserEdit = Boolean(currentUser?.id);

  const defaultValues = isUserCreate ? USER_CREATE_DEFAULT_VALUES : USER_EDIT_DEFAULT_VALUES;

  const methods = useForm({
    mode: 'onSubmit',
    resolver: zodResolver(isUserCreate ? UserCreateSchema : UserEditSchema),
    defaultValues,
    ...(isUserEdit
      ? {
          values: {
            fullName: currentUser.fullName ?? currentUser.name ?? '',
            email: currentUser.email ?? '',
            phoneNumber:
              currentUser.phoneNumber && currentUser.phoneNumber !== '-'
                ? currentUser.phoneNumber
                : '',
          },
        }
      : {}),
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (isUserCreate) {
        await createUser({
          fullName: data.fullName,
          email: data.email,
          password: data.password,
          ...(data.phoneNumber ? { phoneNumber: data.phoneNumber } : {}),
        }).unwrap();

        toast.success('Create success!');
        router.push(paths.dashboard.user.list);
        return;
      }

      if (isUserEdit) {
        await updateUser({
          id: currentUser.id,
          fullName: data.fullName,
          email: data.email,
          ...(data.phoneNumber ? { phoneNumber: data.phoneNumber } : { phoneNumber: null }),
        }).unwrap();

        toast.success('Update success!');
        router.push(paths.dashboard.user.list);
      }
    } catch (error) {
      console.error(error);
      toast.error(
        error?.status === 409
          ? 'This email is already in use.'
          : getErrorMessage(error) || (isUserEdit ? 'Failed to update user.' : 'Failed to create user.')
      );
    }
  });

  const handleDeactivate = async () => {
    try {
      await updateUserStatus({ id: currentUser.id, isActive: false }).unwrap();
      toast.success('User deactivated!');
      router.push(paths.dashboard.user.list);
    } catch (error) {
      toast.error(getErrorMessage(error) || 'Failed to deactivate user.');
    }
  };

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
              {isUserCreate && (
                <Field.Text
                  name="password"
                  label="Password"
                  placeholder="6+ characters"
                  type={showPassword.value ? 'text' : 'password'}
                  slotProps={{
                    inputLabel: { shrink: true },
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
              )}
              <Field.Phone
                name="phoneNumber"
                label="Phone number (optional)"
                defaultCountry="US"
              />
            </Box>

            <Stack sx={{ mt: 3, gap: 1.5 }}>
              <Button type="submit" variant="contained" loading={isSubmitting} fullWidth>
                {isUserCreate ? 'Create user' : 'Save changes'}
              </Button>

              {isUserEdit && currentUser?.isActive !== false && currentUser?.status !== 'inactive' && (
                <Button variant="soft" color="error" fullWidth onClick={handleDeactivate}>
                  Deactivate user
                </Button>
              )}
            </Stack>
          </Card>
        </Grid>
      </Grid>
    </Form>
  );
}
