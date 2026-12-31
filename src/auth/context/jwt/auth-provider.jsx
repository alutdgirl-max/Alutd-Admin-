import { useMemo } from 'react';

import { useGetMeQuery } from 'src/redux/api/auth-api';

import { getAdminAccessToken } from './token';
import { AuthContext } from '../auth-context';

// ----------------------------------------------------------------------

export function AuthProvider({ children }) {
  const hasToken = !!getAdminAccessToken();
  const { data: rawUser, isLoading, isFetching, refetch } = useGetMeQuery(undefined, {
    skip: !hasToken,
  });

  const memoizedValue = useMemo(() => {
    const user = rawUser
      ? {
          ...rawUser,
          displayName: rawUser.fullName,
          role: rawUser.roles?.[0]?.name ?? 'admin',
        }
      : null;

    const loading = hasToken && (isLoading || (isFetching && !user));

    return {
      user,
      checkUserSession: refetch,
      loading,
      authenticated: !!user && !loading,
      unauthenticated: !user && !loading,
    };
  }, [rawUser, isLoading, isFetching, refetch, hasToken]);

  return <AuthContext value={memoizedValue}>{children}</AuthContext>;
}
