import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetCategoryQuery } from 'src/redux/api/categories-api';

import { Label } from 'src/components/label';
import { EmptyContent } from 'src/components/empty-content';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { CategoryTagsSection } from 'src/sections/catalog/category-tags-section';
import { CategorySubcategoriesSection } from 'src/sections/catalog/category-subcategories-section';

// ----------------------------------------------------------------------

export function CategoryDetailView({ id }) {
  const { data: category, isLoading, isError } = useGetCategoryQuery(id, { skip: !id });

  const heading = category?.name ?? (isLoading ? 'Loading…' : 'Category');
  const isSubcategory = Boolean(category?.parent || category?.parentId);

  const breadcrumbLinks = [
    { name: 'Dashboard', href: paths.dashboard.root },
    { name: 'Catalog', href: paths.dashboard.catalog.root },
    { name: 'Categories', href: paths.dashboard.catalog.categories.list },
  ];

  if (isSubcategory && category?.parent) {
    breadcrumbLinks.push({
      name: category.parent.name,
      href: paths.dashboard.catalog.categories.detail(category.parent.id),
    });
  }

  breadcrumbLinks.push({ name: category?.name ?? id });

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading={heading}
        links={breadcrumbLinks}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      {isError && !isLoading && (
        <EmptyContent
          filled
          title={isSubcategory ? 'Subcategory not found' : 'Category not found'}
          description="The item you are looking for does not exist or was removed."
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
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="subtitle1">{category?.name}</Typography>
                    <Label
                      variant="soft"
                      color={isSubcategory ? 'info' : 'primary'}
                      sx={{ textTransform: 'none' }}
                    >
                      {isSubcategory ? 'Subcategory' : 'Category'}
                    </Label>
                  </Stack>
                  <Typography variant="body2" color="text.secondary">
                    Code: {category?.slug ?? category?.code ?? '—'}
                  </Typography>
                </Stack>

                <Label
                  variant="soft"
                  color={category?.isActive === false ? 'default' : 'success'}
                >
                  {category?.isActive === false ? 'Inactive' : 'Active'}
                </Label>
              </Stack>
            )}
          </Box>

          {!isSubcategory && (
            <>
              <CategorySubcategoriesSection categoryId={id} />
              <CategoryTagsSection categoryId={id} />
            </>
          )}
        </>
      )}
    </DashboardContent>
  );
}
