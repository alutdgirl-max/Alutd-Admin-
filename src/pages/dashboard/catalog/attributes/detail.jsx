import { useParams } from 'src/routes/hooks';

import { CONFIG } from 'src/global-config';

import { AttributeDetailView } from 'src/sections/catalog/view';

// ----------------------------------------------------------------------

const metadata = { title: `Attribute | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  const { id = '' } = useParams();

  return (
    <>
      <title>{metadata.title}</title>

      <AttributeDetailView id={id} />
    </>
  );
}
