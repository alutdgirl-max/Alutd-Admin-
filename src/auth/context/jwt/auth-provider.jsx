import { useMemo } from 'react';

import { useGetMeQuery } from 'src/redux/api/auth-api';

import { AuthContext } from '../auth-context';

// ----------------------------------------------------------------------

export function AuthProvider({ children }) {
  const { data: rawUser, isLoading, refetch } = useGetMeQuery();

  const memoizedValue = useMemo(() => {
    const user = rawUser
      ? {
          ...rawUser,
          displayName: rawUser.fullName,
          role: rawUser.roles?.[0]?.name ?? 'admin',
        }
      : null;

    return {
      user,
      checkUserSession: refetch,
      loading: isLoading,
      authenticated: !!user && !isLoading,
      unauthenticated: !user && !isLoading,
    };
  }, [rawUser, isLoading, refetch]);

  return <AuthContext value={memoizedValue}>{children}</AuthContext>;
}
