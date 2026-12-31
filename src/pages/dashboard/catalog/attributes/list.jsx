import { CONFIG } from 'src/global-config';

import { AttributesListView } from 'src/sections/catalog/view';

// ----------------------------------------------------------------------

const metadata = { title: `Attributes list | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <title>{metadata.title}</title>

      <AttributesListView />
    </>
  );
}
