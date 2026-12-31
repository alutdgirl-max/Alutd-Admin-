import { CONFIG } from 'src/global-config';

import { SellerProfileChangeRequestsListView } from 'src/sections/sellers/view/seller-profile-change-requests-list-view';

// ----------------------------------------------------------------------

const metadata = { title: `Seller profile change requests | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <title>{metadata.title}</title>

      <SellerProfileChangeRequestsListView />
    </>
  );
}
