import { useParams } from 'src/routes/hooks';

import { CONFIG } from 'src/global-config';

import { SellerDetailView } from 'src/sections/sellers/view/seller-detail-view';

// ----------------------------------------------------------------------

const metadata = { title: `Seller | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  const { id = '' } = useParams();

  return (
    <>
      <title>{metadata.title}</title>

      <SellerDetailView id={id} />
    </>
  );
}
