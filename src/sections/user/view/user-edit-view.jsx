import { paths } from 'src/routes/paths';

import { DashboardContent } from 'src/layouts/dashboard';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { UserCreateEditForm } from '../user-create-edit-form';

// ----------------------------------------------------------------------

export function UserEditView({ user: currentUser }) {
  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Edit"
        backHref={paths.dashboard.user.list}
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'User', href: paths.dashboard.user.root },
          { name: currentUser?.fullName ?? currentUser?.name ?? 'Edit' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      {currentUser ? (
        <UserCreateEditForm currentUser={currentUser} />
      ) : (
        <div>User not found</div>
      )}
    </DashboardContent>
  );
}
