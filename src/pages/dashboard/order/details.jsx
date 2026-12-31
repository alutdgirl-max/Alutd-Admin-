import { useMemo } from 'react';

import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';

import { paths } from 'src/routes/paths';
import { useParams } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { CONFIG } from 'src/global-config';
import { useGetOrderQuery } from 'src/redux/api/orders-api';

import { EmptyContent } from 'src/components/empty-content';

import { mapOrderRow } from 'src/sections/order/map-order';
import { OrderDetailsView } from 'src/sections/order/view';

// ----------------------------------------------------------------------

const metadata = { title: `Order details | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  const { id = '' } = useParams();
  const { data, isLoading, isError } = useGetOrderQuery(id, { skip: !id });

  const order = useMemo(() => (data ? mapOrderRow(data) : null), [data]);

  if (isError && !isLoading) {
    return (
      <>
        <title>{metadata.title}</title>
        <EmptyContent
          filled
          title="Order not found"
          description="The order you are looking for does not exist or was removed."
          action={
            <Button
              component={RouterLink}
              href={paths.dashboard.order.root}
              variant="contained"
              sx={{ mt: 3 }}
            >
              Back to list
            </Button>
          }
        />
      </>
    );
  }

  if (isLoading || !order) {
    return (
      <>
        <title>{metadata.title}</title>
        <Skeleton variant="rounded" height={480} sx={{ m: 3 }} />
      </>
    );
  }

  return (
    <>
      <title>{metadata.title}</title>

      <OrderDetailsView order={order} />
    </>
  );
}
