import { CONFIG } from 'src/global-config';

import { SellerVerificationListView } from 'src/sections/sellers/view/seller-verification-list-view';

// ----------------------------------------------------------------------

const metadata = { title: `Seller verification | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <title>{metadata.title}</title>

      <SellerVerificationListView />
    </>
  );
}
