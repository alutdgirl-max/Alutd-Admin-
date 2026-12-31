import { CONFIG } from 'src/global-config';

import { BuyersListView } from 'src/sections/buyers/view/buyers-list-view';

// ----------------------------------------------------------------------

const metadata = { title: `Buyers list | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <title>{metadata.title}</title>

      <BuyersListView />
    </>
  );
}
