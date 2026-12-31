import { paths } from 'src/routes/paths';

import { UserListView } from 'src/sections/user/view/user-list-view';

// ----------------------------------------------------------------------

const BUYER_FIXED_ROLES = ['user'];

export function BuyersListView() {
  return (
    <UserListView
      entityLabel="Buyer"
      pathsConfig={paths.dashboard.buyers}
      fixedRoles={BUYER_FIXED_ROLES}
      filterMode="status"
      showCompany={false}
      showRole={false}
      showCreate={false}
      linkName={false}
    />
  );
}
