import { CONFIG } from 'src/global-config';

import { SellersListView } from 'src/sections/sellers/view/sellers-list-view';

// ----------------------------------------------------------------------

const metadata = { title: `Sellers list | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <title>{metadata.title}</title>

      <SellersListView />
    </>
  );
}
