import { useCallback } from 'react';

import Button from '@mui/material/Button';

import { paths } from 'src/routes/paths';

import { useSignOutMutation } from 'src/redux/api/auth-api';

import { clearAdminAccessToken } from 'src/auth/context/jwt/token';

// ----------------------------------------------------------------------

export function SignOutButton({ onClose, sx, ...other }) {
  const [signOut] = useSignOutMutation();

  const handleLogout = useCallback(async () => {
    try {
      await signOut().unwrap();
    } catch (error) {
      console.error(error);
    } finally {
      clearAdminAccessToken();
      onClose?.();
      window.location.assign(paths.auth.jwt.signIn);
    }
  }, [signOut, onClose]);

  return (
    <Button
      fullWidth
      variant="soft"
      size="large"
      color="error"
      onClick={handleLogout}
      sx={sx}
      {...other}
    >
      Logout
    </Button>
  );
}
