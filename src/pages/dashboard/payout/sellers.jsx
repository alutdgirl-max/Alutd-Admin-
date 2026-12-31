import { CONFIG } from 'src/global-config';

import { SellerPayoutsView } from 'src/sections/payout/view';

// ----------------------------------------------------------------------

const metadata = { title: `Seller Payouts | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <title>{metadata.title}</title>

      <SellerPayoutsView />
    </>
  );
}
