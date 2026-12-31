import { CONFIG } from 'src/global-config';

import { CategoriesListView } from 'src/sections/catalog/view';

// ----------------------------------------------------------------------

const metadata = { title: `Categories list | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <title>{metadata.title}</title>

      <CategoriesListView />
    </>
  );
}
