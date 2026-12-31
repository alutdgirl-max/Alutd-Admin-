import { useMemo } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import CardHeader from '@mui/material/CardHeader';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { fDateTime } from 'src/utils/format-time';
import { fNumber, fCurrency } from 'src/utils/format-number';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetProductQuery } from 'src/redux/api/products-api';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { EmptyContent } from 'src/components/empty-content';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

// ----------------------------------------------------------------------

export function ProductDetailView({ id }) {
  const { data: product, isLoading, isError } = useGetProductQuery(id, { skip: !id });

  const seller = product?.seller ?? {};
  const address = product?.address ?? null;
  const counts = product?.counts ?? {};

  const displayTitle =
    product?.title ||
    product?.brand?.name ||
    product?.category?.name ||
    (isLoading ? 'Loading…' : 'Untitled product');

  const coverUrl =
    resolveMediaUrl(product?.coverMedia) || resolveMediaUrl(product?.images?.[0]) || '';

  const images = useMemo(() => {
    if (Array.isArray(product?.images) && product.images.length) {
      return [...product.images].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    }
    if (resolveMediaUrl(product?.coverMedia)) {
      return [product.coverMedia];
    }
    return [];
  }, [product?.coverMedia, product?.images]);

  const attributes = product?.attributes ?? [];
  const tags = product?.tags ?? [];

  if (isError && !isLoading) {
    return (
      <DashboardContent>
        <EmptyContent
          filled
          title="Product not found"
          description="The product you are looking for does not exist or was removed."
          action={
            <Button
              component={RouterLink}
              href={paths.dashboard.product.root}
              variant="contained"
              sx={{ mt: 3 }}
            >
              Back to list
            </Button>
          }
        />
      </DashboardContent>
    );
  }

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading={displayTitle}
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Product', href: paths.dashboard.product.root },
          { name: 'List', href: paths.dashboard.product.root },
          { name: displayTitle },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardHeader
              title="Product details"
              action={
                <Stack direction="row" spacing={1} sx={{ mr: 2, mt: 1 }}>
                  <Label variant="soft" color={getStatusColor(product?.status)}>
                    {product?.status ?? '—'}
                  </Label>
                  <Label variant="soft" color={product?.isVisible ? 'success' : 'default'}>
                    {product?.isVisible ? 'Visible' : 'Hidden'}
                  </Label>
                </Stack>
              }
            />
            <Box sx={{ p: 3, pt: 0 }}>
              {isLoading ? (
                <Stack spacing={2}>
                  <Skeleton height={28} />
                  <Skeleton height={28} />
                  <Skeleton height={120} />
                </Stack>
              ) : (
                <Stack spacing={2}>
                  <DetailRow label="Title" value={product?.title || '—'} />
                  <DetailRow
                    label="Price"
                    value={
                      product?.price != null
                        ? `${fCurrency(product.price)}${product.currency ? ` ${product.currency}` : ''}`
                        : '—'
                    }
                  />
                  <DetailRow label="Brand" value={product?.brand?.name ?? '—'} />
                  <DetailRow label="Category" value={product?.category?.name ?? '—'} />
                  <DetailRow
                    label="Current step"
                    value={product?.currentStep != null ? String(product.currentStep) : '—'}
                  />
                  <DetailRow
                    label="Condition"
                    value={
                      formatNamedValue(product?.condition) ||
                      product?.conditionNote ||
                      '—'
                    }
                  />
                  <DetailRow
                    label="Created"
                    value={product?.createdAt ? fDateTime(product.createdAt) : '—'}
                  />
                  <DetailRow
                    label="Updated"
                    value={product?.updatedAt ? fDateTime(product.updatedAt) : '—'}
                  />
                  {product?.description ? (
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Description
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: 'pre-wrap' }}>
                        {product.description}
                      </Typography>
                    </Box>
                  ) : null}
                </Stack>
              )}
            </Box>
          </Card>

          <Card sx={{ mt: 3 }}>
            <CardHeader title="Media" />
            <Box sx={{ p: 3, pt: 0, display: 'flex', flexWrap: 'wrap', gap: 2 }}>
              {isLoading ? (
                <Skeleton variant="rounded" width={160} height={160} />
              ) : images.length ? (
                images.map((image, index) => {
                  const mediaSrc = resolveMediaUrl(image);

                  return (
                    <Box key={image.id ?? mediaSrc ?? index} sx={{ position: 'relative' }}>
                      <Avatar
                        src={mediaSrc}
                        variant="rounded"
                        sx={{ width: 160, height: 160 }}
                      />
                      {image.isCover || mediaSrc === coverUrl ? (
                        <Label
                          variant="filled"
                          color="info"
                          sx={{ position: 'absolute', top: 8, left: 8 }}
                        >
                          Cover
                        </Label>
                      ) : null}
                    </Box>
                  );
                })
              ) : (
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  No images.
                </Typography>
              )}
            </Box>
          </Card>

          {(attributes.length > 0 || tags.length > 0) && (
            <Card sx={{ mt: 3 }}>
              <CardHeader title="Attributes & tags" />
              <Box sx={{ p: 3, pt: 0 }}>
                {attributes.length ? (
                  <Box sx={{ mb: tags.length ? 2 : 0 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Attributes
                    </Typography>
                    <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1 }}>
                      {attributes.map((attribute, index) => (
                        <Chip
                          key={attribute.id ?? attribute.name ?? index}
                          label={formatAttributeLabel(attribute)}
                          size="small"
                          variant="soft"
                        />
                      ))}
                    </Stack>
                  </Box>
                ) : null}

                {tags.length ? (
                  <Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Tags
                    </Typography>
                    <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1 }}>
                      {tags.map((tag, index) => (
                        <Chip
                          key={tag.id ?? tag.name ?? tag.slug ?? index}
                          label={formatNamedValue(tag) || '—'}
                          size="small"
                          variant="outlined"
                        />
                      ))}
                    </Stack>
                  </Box>
                ) : null}
              </Box>
            </Card>
          )}
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardHeader title="Seller" />
            <Box sx={{ p: 3, pt: 0 }}>
              {isLoading ? (
                <Skeleton height={72} />
              ) : (
                <Stack spacing={2}>
                  <DetailRow label="Name" value={seller.fullName ?? '—'} />
                  <DetailRow label="Email" value={seller.email ?? '—'} />
                  {seller.id ? (
                    <Button
                      component={RouterLink}
                      href={paths.dashboard.sellers.detail(seller.id)}
                      variant="outlined"
                      startIcon={<Iconify icon="solar:eye-bold" />}
                    >
                      View seller
                    </Button>
                  ) : null}
                </Stack>
              )}
            </Box>
          </Card>

          <Card sx={{ mt: 3 }}>
            <CardHeader title="Engagement" />
            <Box sx={{ p: 3, pt: 0 }}>
              {isLoading ? (
                <Skeleton height={72} />
              ) : (
                <Stack spacing={1.5}>
                  <CountRow label="Likes" value={counts.likes} />
                  <CountRow label="Comments" value={counts.comments} />
                  <CountRow label="Order items" value={counts.orderItems} />
                </Stack>
              )}
            </Box>
          </Card>

          <Card sx={{ mt: 3 }}>
            <CardHeader title="Address" />
            <Box sx={{ p: 3, pt: 0 }}>
              {isLoading ? (
                <Skeleton height={120} />
              ) : address ? (
                <Stack spacing={1.5}>
                  <DetailRow label="Name" value={address.fullName} />
                  <DetailRow label="Phone" value={address.phoneNumber} />
                  <DetailRow
                    label="Address"
                    value={[address.addressLine1, address.addressLine2].filter(Boolean).join(', ')}
                  />
                  <DetailRow
                    label="City / State"
                    value={[address.city, address.state].filter(Boolean).join(', ')}
                  />
                  <DetailRow
                    label="Country / ZIP"
                    value={[address.country, address.postalCode].filter(Boolean).join(' · ')}
                  />
                  {address.isDefault ? (
                    <>
                      <Divider sx={{ borderStyle: 'dashed' }} />
                      <Label variant="soft" color="info">
                        Default address
                      </Label>
                    </>
                  ) : null}
                </Stack>
              ) : (
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  No address on file.
                </Typography>
              )}
            </Box>
          </Card>
        </Grid>
      </Grid>
    </DashboardContent>
  );
}

// ----------------------------------------------------------------------

function DetailRow({ label, value }) {
  const displayValue =
    value != null && typeof value === 'object' && !Array.isArray(value) && !value.$$typeof
      ? formatNamedValue(value) || '—'
      : (value ?? '—');

  return (
    <Box>
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography component="div" variant="body2" sx={{ mt: 0.5 }}>
        {displayValue}
      </Typography>
    </Box>
  );
}

function CountRow({ label, value }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', typography: 'body2' }}>
      <Box sx={{ color: 'text.secondary' }}>{label}</Box>
      <Typography variant="subtitle2">{fNumber(value ?? 0)}</Typography>
    </Box>
  );
}

function getStatusColor(status) {
  const value = String(status || '').toLowerCase();

  if (['active', 'approved', 'published', 'sold'].includes(value)) {
    return 'success';
  }

  if (['submitted', 'pending', 'draft', 'underreview'].includes(value)) {
    return 'warning';
  }

  if (['rejected', 'suspended', 'inactive', 'archived'].includes(value)) {
    return 'error';
  }

  return 'default';
}

function formatNamedValue(value) {
  if (value == null || value === '') {
    return '';
  }

  if (typeof value !== 'object') {
    return String(value);
  }

  const name = value.name ?? value.label ?? value.title ?? value.slug;
  if (name == null) {
    return '';
  }

  if (value.score != null) {
    return `${name} (${value.score})`;
  }

  return String(name);
}

function resolveMediaUrl(media) {
  if (!media) return '';
  if (String(media.mediaType ?? '').toLowerCase() === 'video') {
    return media.thumbnailUrl || media.imageUrl || media.url || '';
  }
  return media.imageUrl || media.url || media.thumbnailUrl || '';
}

function formatAttributeLabel(attribute) {
  if (attribute == null) {
    return '—';
  }

  if (typeof attribute !== 'object') {
    return String(attribute);
  }

  const name = formatNamedValue(attribute.name ?? attribute.label) || 'Attribute';
  const rawValue = attribute.value ?? attribute.attributeValue ?? attribute.selectedValue;

  if (rawValue == null || rawValue === '') {
    return name;
  }

  const value = formatNamedValue(rawValue) || String(rawValue);
  return `${name}: ${value}`;
}
