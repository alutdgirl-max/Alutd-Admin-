import { CONFIG } from 'src/global-config';

import { PayoutDashboardView } from 'src/sections/payout/view';

// ----------------------------------------------------------------------

const metadata = { title: `Payout | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <title>{metadata.title}</title>

      <PayoutDashboardView />
    </>
  );
}
