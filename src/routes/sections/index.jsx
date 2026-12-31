import { lazy, Suspense } from 'react';
import { Navigate } from 'react-router';

import { paths } from 'src/routes/paths';

import { SplashScreen } from 'src/components/loading-screen';

import { authRoutes } from './auth';
import { dashboardRoutes } from './dashboard';

// ----------------------------------------------------------------------

const Page404 = lazy(() => import('src/pages/error/404'));

export const routesSection = [
  {
    path: '/',
    element: (
      <Suspense fallback={<SplashScreen />}>
        <Navigate to={paths.dashboard.root} replace />
      </Suspense>
    ),
  },

  // Auth
  ...authRoutes,
  ...dashboardRoutes,

  // No match
  { path: '*', element: <Page404 /> },
];
