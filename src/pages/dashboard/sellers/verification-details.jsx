import { useParams } from 'src/routes/hooks';

import { CONFIG } from 'src/global-config';

import { SellerVerificationDetailsView } from 'src/sections/sellers/view/seller-verification-details-view';

// ----------------------------------------------------------------------

const metadata = { title: `Seller verification details | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  const { id = '' } = useParams();

  return (
    <>
      <title>{metadata.title}</title>

      <SellerVerificationDetailsView id={id} />
    </>
  );
}
