import { useParams } from 'src/routes/hooks';

import { CONFIG } from 'src/global-config';
import { useGetUserQuery } from 'src/redux/api/users-api';

import { LoadingScreen } from 'src/components/loading-screen';

import { UserEditView } from 'src/sections/user/view';

// ----------------------------------------------------------------------

const metadata = { title: `User edit | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  const { id = '' } = useParams();
  const { data: currentUser, isLoading, isError } = useGetUserQuery(id, { skip: !id });

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (isError || !currentUser) {
    return (
      <>
        <title>{metadata.title}</title>
        <UserEditView user={null} />
      </>
    );
  }

  return (
    <>
      <title>{metadata.title}</title>

      <UserEditView user={currentUser} />
    </>
  );
}
