import { CONFIG } from 'src/global-config';

import { UserListView } from 'src/sections/user/view';

// ----------------------------------------------------------------------

const metadata = { title: `User list | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <title>{metadata.title}</title>

      <UserListView
        fixedRoles={['admin']}
        showCompany={false}
        showRole={false}
        filterMode="search"
      />
    </>
  );
}
