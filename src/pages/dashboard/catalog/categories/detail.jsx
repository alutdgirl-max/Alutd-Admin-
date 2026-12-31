import { useParams } from 'src/routes/hooks';

import { CONFIG } from 'src/global-config';

import { CategoryDetailView } from 'src/sections/catalog/view';

// ----------------------------------------------------------------------

const metadata = { title: `Category | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  const { id = '' } = useParams();

  return (
    <>
      <title>{metadata.title}</title>

      <CategoryDetailView id={id} />
    </>
  );
}
