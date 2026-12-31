import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetAttributeQuery } from 'src/redux/api/attributes-api';

import { Label } from 'src/components/label';
import { EmptyContent } from 'src/components/empty-content';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { AttributeValuesSection } from 'src/sections/catalog/attribute-values-section';

// ----------------------------------------------------------------------

export function AttributeDetailView({ id }) {
  const { data: attribute, isLoading, isError } = useGetAttributeQuery(id, { skip: !id });

  const heading = attribute?.name ?? (isLoading ? 'Loading…' : 'Attribute');

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading={heading}
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Catalog', href: paths.dashboard.catalog.root },
          { name: 'Attributes', href: paths.dashboard.catalog.attributes.list },
          { name: attribute?.name ?? id },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      {isError && !isLoading && (
        <EmptyContent
          filled
          title="Attribute not found"
          description="The attribute you are looking for does not exist or was removed."
          sx={{ py: 10 }}
        />
      )}

      {!isError && (
        <>
          <Box
            sx={{
              p: 2.5,
              mb: 3,
              borderRadius: 2,
              bgcolor: 'background.neutral',
            }}
          >
            {isLoading ? (
              <Stack spacing={1}>
                <Skeleton variant="text" width={240} height={28} />
                <Skeleton variant="text" width={160} height={20} />
              </Stack>
            ) : (
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                spacing={2}
              >
                <Stack spacing={0.5}>
                  <Typography variant="subtitle1">{attribute?.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Code: {attribute?.code ?? attribute?.slug ?? '—'}
                    {attribute?.sortOrder != null && ` · Sort order: ${attribute.sortOrder}`}
                  </Typography>
                </Stack>

                <Label
                  variant="soft"
                  color={attribute?.isActive === false ? 'default' : 'success'}
                >
                  {attribute?.isActive === false ? 'Inactive' : 'Active'}
                </Label>
              </Stack>
            )}
          </Box>

          <AttributeValuesSection attributeId={id} />
        </>
      )}
    </DashboardContent>
  );
}
