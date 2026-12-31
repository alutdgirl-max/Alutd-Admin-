import { useParams } from 'src/routes/hooks';

import { CONFIG } from 'src/global-config';

import { SellerProfileChangeRequestDetailView } from 'src/sections/sellers/view/seller-profile-change-request-detail-view';

// ----------------------------------------------------------------------

const metadata = { title: `Profile change request | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  const { id = '' } = useParams();

  return (
    <>
      <title>{metadata.title}</title>

      <SellerProfileChangeRequestDetailView id={id} />
    </>
  );
}
