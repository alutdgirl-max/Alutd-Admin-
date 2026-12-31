import { lazy, Suspense } from 'react';
import { Outlet, Navigate } from 'react-router';

import { CONFIG } from 'src/global-config';
import { DashboardLayout } from 'src/layouts/dashboard';

import { LoadingScreen } from 'src/components/loading-screen';

import { AccountLayout } from 'src/sections/account/account-layout';

import { AuthGuard } from 'src/auth/guard';

import { usePathname } from '../hooks';

// ----------------------------------------------------------------------

// Overview
const IndexPage = lazy(() => import('src/pages/dashboard'));
const OverviewEcommercePage = lazy(() => import('src/pages/dashboard/ecommerce'));
const OverviewAnalyticsPage = lazy(() => import('src/pages/dashboard/analytics'));
// Product
const ProductListPage = lazy(() => import('src/pages/dashboard/product/list'));
const ProductCreatePage = lazy(() => import('src/pages/dashboard/product/new'));
const ProductDetailsPage = lazy(() => import('src/pages/dashboard/product/details'));
const ProductEditPage = lazy(() => import('src/pages/dashboard/product/edit'));
// Order
const OrderListPage = lazy(() => import('src/pages/dashboard/order/list'));
const OrderDetailsPage = lazy(() => import('src/pages/dashboard/order/details'));
// Payout
const PayoutDashboardPage = lazy(() => import('src/pages/dashboard/payout'));
const SellerPayoutsPage = lazy(() => import('src/pages/dashboard/payout/sellers'));
// User
const UserListPage = lazy(() => import('src/pages/dashboard/user/list'));
const UserCreatePage = lazy(() => import('src/pages/dashboard/user/new'));
const UserEditPage = lazy(() => import('src/pages/dashboard/user/edit'));
const BuyersListPage = lazy(() => import('src/pages/dashboard/buyers/list'));
const SellersListPage = lazy(() => import('src/pages/dashboard/sellers/list'));
const SellersDetailPage = lazy(() => import('src/pages/dashboard/sellers/detail'));
const SellerProfileChangeRequestsListPage = lazy(
  () => import('src/pages/dashboard/sellers/profile-change-requests/list')
);
const SellerProfileChangeRequestDetailPage = lazy(
  () => import('src/pages/dashboard/sellers/profile-change-requests/detail')
);
// Catalog
const CatalogCategoriesListPage = lazy(() => import('src/pages/dashboard/catalog/categories/list'));
const CatalogCategoryDetailPage = lazy(
  () => import('src/pages/dashboard/catalog/categories/detail')
);
const CatalogAttributesListPage = lazy(() => import('src/pages/dashboard/catalog/attributes/list'));
const CatalogAttributeDetailPage = lazy(
  () => import('src/pages/dashboard/catalog/attributes/detail')
);
const CatalogBrandsListPage = lazy(() => import('src/pages/dashboard/catalog/brands/list'));
const CatalogFashionStylesListPage = lazy(
  () => import('src/pages/dashboard/catalog/fashion-styles/list')
);
// Account
const AccountGeneralPage = lazy(() => import('src/pages/dashboard/user/account/general'));
const AccountNotificationsPage = lazy(
  () => import('src/pages/dashboard/user/account/notifications')
);
const AccountChangePasswordPage = lazy(
  () => import('src/pages/dashboard/user/account/change-password')
);
// Permission
const PermissionDeniedPage = lazy(() => import('src/pages/dashboard/permission'));

// ----------------------------------------------------------------------

function SuspenseOutlet() {
  const pathname = usePathname();
  return (
    <Suspense key={pathname} fallback={<LoadingScreen />}>
      <Outlet />
    </Suspense>
  );
}

const dashboardLayout = () => (
  <DashboardLayout>
    <SuspenseOutlet />
  </DashboardLayout>
);

const accountLayout = () => (
  <AccountLayout>
    <SuspenseOutlet />
  </AccountLayout>
);

export const dashboardRoutes = [
  {
    path: 'dashboard',
    element: CONFIG.auth.skip ? dashboardLayout() : <AuthGuard>{dashboardLayout()}</AuthGuard>,
    children: [
      { index: true, element: <IndexPage /> },
      { path: 'ecommerce', element: <OverviewEcommercePage /> },
      { path: 'analytics', element: <OverviewAnalyticsPage /> },
      {
        path: 'user',
        children: [
          { index: true, element: <UserListPage /> },
          { path: 'list', element: <UserListPage /> },
          { path: 'new', element: <UserCreatePage /> },
          { path: ':id/edit', element: <UserEditPage /> },
          {
            path: 'account',
            element: accountLayout(),
            children: [
              { index: true, element: <AccountGeneralPage /> },
              { path: 'notifications', element: <AccountNotificationsPage /> },
              { path: 'change-password', element: <AccountChangePasswordPage /> },
            ],
          },
        ],
      },
      {
        path: 'buyers',
        children: [
          { index: true, element: <BuyersListPage /> },
          { path: 'list', element: <BuyersListPage /> },
          { path: 'new', element: <UserCreatePage /> },
          { path: ':id/edit', element: <UserEditPage /> },
          {
            path: 'account',
            element: accountLayout(),
            children: [
              { index: true, element: <AccountGeneralPage /> },
              { path: 'notifications', element: <AccountNotificationsPage /> },
              { path: 'change-password', element: <AccountChangePasswordPage /> },
            ],
          },
        ],
      },
      {
        path: 'sellers',
        children: [
          { index: true, element: <SellersListPage /> },
          { path: 'list', element: <SellersListPage /> },
          { path: 'profile-change-requests/list', element: <SellerProfileChangeRequestsListPage /> },
          { path: 'profile-change-requests/:id', element: <SellerProfileChangeRequestDetailPage /> },
          { path: 'new', element: <UserCreatePage /> },
          {
            path: 'account',
            element: accountLayout(),
            children: [
              { index: true, element: <AccountGeneralPage /> },
              { path: 'notifications', element: <AccountNotificationsPage /> },
              { path: 'change-password', element: <AccountChangePasswordPage /> },
            ],
          },
          { path: ':id/edit', element: <UserEditPage /> },
          { path: ':id', element: <SellersDetailPage /> },
        ],
      },
      {
        path: 'catalog',
        children: [
          {
            index: true,
            element: <Navigate to="/dashboard/catalog/categories/list" replace />,
          },
          {
            path: 'categories',
            children: [
              { index: true, element: <CatalogCategoriesListPage /> },
              { path: 'list', element: <CatalogCategoriesListPage /> },
              { path: ':id', element: <CatalogCategoryDetailPage /> },
            ],
          },
          {
            path: 'attributes',
            children: [
              { index: true, element: <CatalogAttributesListPage /> },
              { path: 'list', element: <CatalogAttributesListPage /> },
              { path: ':id', element: <CatalogAttributeDetailPage /> },
            ],
          },
          {
            path: 'brands',
            children: [
              { index: true, element: <CatalogBrandsListPage /> },
              { path: 'list', element: <CatalogBrandsListPage /> },
            ],
          },
          {
            path: 'fashion-styles',
            children: [
              { index: true, element: <CatalogFashionStylesListPage /> },
              { path: 'list', element: <CatalogFashionStylesListPage /> },
            ],
          },
        ],
      },
      {
        path: 'product',
        children: [
          { index: true, element: <ProductListPage /> },
          { path: 'list', element: <ProductListPage /> },
          { path: 'new', element: <ProductCreatePage /> },
          { path: ':id', element: <ProductDetailsPage /> },
          { path: ':id/edit', element: <ProductEditPage /> },
        ],
      },
      {
        path: 'order',
        children: [
          { index: true, element: <OrderListPage /> },
          { path: 'list', element: <OrderListPage /> },
          { path: ':id', element: <OrderDetailsPage /> },
        ],
      },
      {
        path: 'payout',
        children: [
          { index: true, element: <PayoutDashboardPage /> },
          { path: 'sellers', element: <SellerPayoutsPage /> },
        ],
      },
      { path: 'permission', element: <PermissionDeniedPage /> },
    ],
  },
];
