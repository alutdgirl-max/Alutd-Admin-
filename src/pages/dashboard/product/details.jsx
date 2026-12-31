import { useParams } from 'src/routes/hooks';

import { CONFIG } from 'src/global-config';

import { ProductDetailView } from 'src/sections/product/view/product-detail-view';

// ----------------------------------------------------------------------

const metadata = { title: `Product details | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  const { id = '' } = useParams();

  return (
    <>
      <title>{metadata.title}</title>

      <ProductDetailView id={id} />
    </>
  );
}
