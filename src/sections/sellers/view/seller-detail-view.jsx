import { useMemo, useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Accordion from '@mui/material/Accordion';
import Typography from '@mui/material/Typography';
import CardHeader from '@mui/material/CardHeader';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { fCurrency } from 'src/utils/format-number';
import { fDate, fDateTime } from 'src/utils/format-time';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetSellerProfileQuery } from 'src/redux/api/seller-profiles-api';
import { useGetSellerStatusesQuery } from 'src/redux/api/configurations-api';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { EmptyContent } from 'src/components/empty-content';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { SellerStatusDialog } from 'src/sections/sellers/seller-status-dialog';

// ----------------------------------------------------------------------

export function SellerDetailView({ id }) {
  const { data: profile, isLoading, isError } = useGetSellerProfileQuery(id, { skip: !id });
  const { data: statuses = [] } = useGetSellerStatusesQuery();

  const [statusDialog, setStatusDialog] = useState({ open: false, mode: 'update' });

  const statusLabels = useMemo(
    () =>
      statuses.reduce((acc, item) => {
        acc[item.code] = item.name;
        return acc;
      }, {}),
    [statuses]
  );

  const heading =
    profile?.displayName ??
    profile?.storeName ??
    profile?.user?.fullName ??
    (isLoading ? 'Loading…' : 'Seller');

  const profileImageUrl = useMemo(
    () => getImageUrlByType(profile?.images, 'profileImageUrl'),
    [profile?.images]
  );

  const sortedImages = useMemo(
    () => sortImages(profile?.images),
    [profile?.images]
  );

  const handleOpenApprove = useCallback(() => {
    setStatusDialog({ open: true, mode: 'approve' });
  }, []);

  const handleOpenReject = useCallback(() => {
    setStatusDialog({ open: true, mode: 'reject' });
  }, []);

  const handleOpenUpdateStatus = useCallback(() => {
    setStatusDialog({ open: true, mode: 'update' });
  }, []);

  const handleCloseStatusDialog = useCallback(() => {
    setStatusDialog({ open: false, mode: 'update' });
  }, []);

  const breadcrumbLinks = [
    { name: 'Dashboard', href: paths.dashboard.root },
    { name: 'Sellers', href: paths.dashboard.sellers.root },
    { name: 'List', href: paths.dashboard.sellers.list },
    { name: heading },
  ];

  if (isError && !isLoading) {
    return (
      <DashboardContent>
        <EmptyContent
          filled
          title="Seller not found"
          description="The seller profile you are looking for does not exist or was removed."
          action={
            <Button
              component={RouterLink}
              href={paths.dashboard.sellers.list}
              variant="contained"
              sx={{ mt: 3 }}
            >
              Back to list
            </Button>
          }
          sx={{ py: 10 }}
        />
      </DashboardContent>
    );
  }

  const counts = profile?.counts ?? {};
  const user = profile?.user ?? {};
  const sellerType = profile?.sellerType;
  const membership = profile?.membership ?? null;
  const storePlan = profile?.storePlan ?? membership?.activePlan ?? null;
  const activePlan = membership?.activePlan ?? storePlan;
  const scheduledPlan = membership?.scheduledPlan ?? null;

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading={heading}
        links={breadcrumbLinks}
        action={
          !isLoading && profile ? (
            <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
              <Button
                variant="outlined"
                startIcon={<Iconify icon="solar:settings-bold" />}
                onClick={handleOpenUpdateStatus}
              >
                Update status
              </Button>

              {profile.status !== 'approved' ? (
                <Button
                  variant="outlined"
                  color="success"
                  startIcon={<Iconify icon="solar:check-circle-bold" />}
                  onClick={handleOpenApprove}
                >
                  Approve
                </Button>
              ) : null}

              {profile.status !== 'rejected' ? (
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<Iconify icon="solar:close-circle-bold" />}
                  onClick={handleOpenReject}
                >
                  Reject
                </Button>
              ) : null}
            </Stack>
          ) : null
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      {isLoading ? (
        <Stack spacing={3}>
          <Skeleton variant="rounded" height={120} />
          <Skeleton variant="rounded" height={240} />
        </Stack>
      ) : (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Stack spacing={3}>
              <Card sx={{ p: 3 }}>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  justifyContent="space-between"
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                  spacing={2}
                >
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar
                      src={profileImageUrl}
                      alt={heading}
                      sx={{ width: 72, height: 72 }}
                    >
                      {heading.charAt(0).toUpperCase()}
                    </Avatar>

                    <Stack spacing={1}>
                      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                        <Typography variant="h6">{heading}</Typography>
                        <Label variant="soft" color={getStatusColor(profile?.status)}>
                          {statusLabels[profile?.status] ?? profile?.status ?? '—'}
                        </Label>
                        {sellerType?.name ? (
                          <Label variant="outlined" color="info">
                            {sellerType.name}
                          </Label>
                        ) : null}
                      </Stack>

                      {profile?.storeName && profile.storeName !== heading ? (
                        <Typography variant="body2" color="text.secondary">
                          {profile.storeName}
                        </Typography>
                      ) : null}

                      {(profile?.contactEmail ?? profile?.storeEmail ?? user.email) ? (
                        <Typography variant="body2" color="text.secondary">
                          {profile?.contactEmail ?? profile?.storeEmail ?? user.email}
                        </Typography>
                      ) : null}
                    </Stack>
                  </Stack>
                </Stack>
              </Card>

              <DetailCard title="Store & profile">
                <DetailGrid>
                  <DetailItem label="Display name" value={profile?.displayName} />
                  <DetailItem label="Store name" value={profile?.storeName} />
                  <DetailItem label="Store email" value={profile?.storeEmail} />
                  <DetailItem label="Contact email" value={profile?.contactEmail} />
                  <DetailItem label="Contact phone" value={profile?.contactPhone} />
                  <DetailItem label="Website" value={profile?.website} />
                  <DetailItem label="License number" value={profile?.licenseNumber} />
                </DetailGrid>

                {profile?.bio ? (
                  <Stack spacing={0.5} sx={{ mt: 2.5 }}>
                    <Typography
                      variant="caption"
                      sx={{ color: 'text.disabled', textTransform: 'uppercase' }}
                    >
                      Bio
                    </Typography>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                      {profile.bio}
                    </Typography>
                  </Stack>
                ) : null}

                {profile?.address ? (
                  <Stack spacing={0.5} sx={{ mt: 2.5 }}>
                    <Typography
                      variant="caption"
                      sx={{ color: 'text.disabled', textTransform: 'uppercase' }}
                    >
                      Address
                    </Typography>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                      {profile.address}
                    </Typography>
                  </Stack>
                ) : null}
              </DetailCard>

              <DetailCard title="User details">
                <DetailGrid>
                  <DetailItem label="Full name" value={user.fullName} />
                  <DetailItem label="Email" value={user.email} />
                  <DetailItem label="Phone number" value={user.phoneNumber} />
                  <DetailItem
                    label="Roles"
                    value={(user.roles ?? []).map((role) => role.name).join(', ') || '—'}
                  />
                </DetailGrid>
              </DetailCard>

              <DetailCard title="Seller type">
                <Stack direction="row" spacing={2} alignItems="center">
                  {sellerType?.imageUrl ? (
                    <Avatar
                      src={sellerType.imageUrl}
                      alt={sellerType.name}
                      variant="rounded"
                      sx={{ width: 56, height: 56 }}
                    />
                  ) : null}

                  <DetailGrid sx={{ flex: 1 }}>
                    <DetailItem label="Name" value={sellerType?.name} />
                    <DetailItem label="Code" value={sellerType?.code} />
                  </DetailGrid>
                </Stack>
              </DetailCard>

              <UserAddressesCard addresses={user.userAddresses} />

              <ListCard title="Social links" items={profile?.socialLinks} emptyLabel="No social links." />

              <ListCard title="Documents" items={profile?.documents} emptyLabel="No documents." />

              <SellerImagesCard images={sortedImages} />
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Stack spacing={3}>
              <MembershipCard
                membership={membership}
                activePlan={activePlan}
                scheduledPlan={scheduledPlan}
              />

              <DetailCard title="Counts">
                <DetailGrid columns={2}>
                  <DetailItem label="Listings" value={counts.listings} />
                  <DetailItem label="Followers" value={counts.followers} />
                  <DetailItem label="Documents" value={counts.documents} />
                  <DetailItem label="Stories" value={counts.stories} />
                </DetailGrid>
              </DetailCard>

              {profile?.reviewNotes ||
              profile?.rejectionReason ||
              profile?.reviewedAt ||
              profile?.reviewedByUser ? (
                <DetailCard title="Review">
                  <Stack spacing={2.5}>
                    {profile?.reviewedByUser ? (
                      <DetailItem
                        label="Reviewed by"
                        value={profile.reviewedByUser.fullName ?? profile.reviewedByUser.email}
                      />
                    ) : null}

                    {profile?.reviewedAt ? (
                      <DetailItem label="Reviewed at" value={fDateTime(profile.reviewedAt)} />
                    ) : null}

                    {profile?.reviewNotes ? (
                      <DetailItem label="Review notes" value={profile.reviewNotes} />
                    ) : null}

                    {profile?.rejectionReason ? (
                      <DetailItem label="Rejection reason" value={profile.rejectionReason} />
                    ) : null}
                  </Stack>
                </DetailCard>
              ) : null}
            </Stack>
          </Grid>
        </Grid>
      )}

      <SellerStatusDialog
        open={statusDialog.open}
        onClose={handleCloseStatusDialog}
        mode={statusDialog.mode}
        profileId={id}
        currentStatus={profile?.status}
        statuses={statuses}
      />
    </DashboardContent>
  );
}

function MembershipCard({ membership, activePlan, scheduledPlan }) {
  if (!membership && !activePlan && !scheduledPlan) {
    return (
      <DetailCard title="Membership" contentSx={{ pt: 2 }}>
        <Typography variant="body2" color="text.secondary">
          No membership details.
        </Typography>
      </DetailCard>
    );
  }

  return (
    <DetailCard title="Membership" contentSx={{ pt: 2 }}>
      <Stack spacing={2}>
        <Stack spacing={1.5}>
          <Label variant="soft" color="success" sx={{ alignSelf: 'flex-start' }}>
            Active
          </Label>

          {activePlan ? (
            <MembershipPlanDetails
              plan={activePlan}
              startDate={membership?.planStartDate}
              endDate={membership?.planEndDate}
            />
          ) : (
            <Typography variant="body2" color="text.secondary">
              No active plan.
            </Typography>
          )}
        </Stack>

        <Accordion
          disableGutters
          defaultExpanded
          elevation={0}
          sx={{
            bgcolor: 'transparent',
            boxShadow: 'none',
            '&:before': { display: 'none' },
          }}
        >
          <AccordionSummary
            expandIcon={<Iconify icon="eva:arrow-ios-downward-fill" width={18} />}
            sx={{
              minHeight: 'unset',
              px: 0,
              py: 0,
              '& .MuiAccordionSummary-content': {
                my: 0,
                alignItems: 'center',
              },
              '& .MuiAccordionSummary-expandIconWrapper': {
                color: 'text.secondary',
              },
            }}
          >
            <Typography variant="subtitle2">Scheduled</Typography>
          </AccordionSummary>

          <AccordionDetails sx={{ px: 0, pt: 1.5, pb: 0 }}>
            {scheduledPlan ? (
              <MembershipPlanDetails plan={scheduledPlan} />
            ) : (
              <Typography variant="body2" color="text.secondary">
                No scheduled plan.
              </Typography>
            )}
          </AccordionDetails>
        </Accordion>
      </Stack>
    </DetailCard>
  );
}

function MembershipPlanDetails({ plan, startDate, endDate }) {
  const price =
    plan.price != null
      ? `${fCurrency(plan.price)}${plan.currency ? ` ${plan.currency}` : ''}`
      : '—';

  return (
    <Stack spacing={1.5}>
      <MembershipRow label="Plan" value={plan.planName || '—'} />
      <MembershipRow label="Amount" value={price} />

      {(startDate || endDate) && (
        <>
          <MembershipRow label="Start" value={startDate ? fDate(startDate) : '—'} />
          <MembershipRow label="End" value={endDate ? fDate(endDate) : '—'} />
        </>
      )}

      {!startDate && !endDate && plan.billingCycle ? (
        <MembershipRow label="Billing" value={formatBillingCycle(plan.billingCycle)} />
      ) : null}

      <MembershipRow
        label="Commission"
        value={plan.commissionPercentage != null ? `${plan.commissionPercentage}%` : '—'}
      />
    </Stack>
  );
}

function MembershipRow({ label, value }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
      <Typography
        variant="body2"
        sx={{ color: 'text.secondary', width: 88, flexShrink: 0 }}
      >
        {label}
      </Typography>
      <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
        {value}
      </Typography>
    </Box>
  );
}

function DetailCard({ title, subheader, children, contentSx }) {
  return (
    <Card>
      <CardHeader title={title} subheader={subheader} />
      <Box sx={{ px: 3, pb: 3, ...contentSx }}>{children}</Box>
    </Card>
  );
}

function DetailGrid({ children, columns = 2, sx }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2.5,
        gridTemplateColumns: {
          xs: '1fr',
          sm: `repeat(${columns}, 1fr)`,
        },
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}

function DetailItem({ label, value }) {
  const isEmpty = value === null || value === undefined || value === '';

  return (
    <Stack spacing={0.5}>
      <Typography variant="caption" sx={{ color: 'text.disabled', textTransform: 'uppercase' }}>
        {label}
      </Typography>
      {typeof value === 'string' || typeof value === 'number' || isEmpty ? (
        <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
          {isEmpty ? '—' : value}
        </Typography>
      ) : (
        value
      )}
    </Stack>
  );
}

function ListCard({ title, items = [], emptyLabel }) {
  const hasItems = items.length > 0;

  return (
    <DetailCard title={title}>
      {hasItems ? (
        <Stack spacing={1.5}>
          {items.map((item, index) => (
            <Box
              key={item.id ?? item.url ?? index}
              sx={{
                p: 1.5,
                borderRadius: 1,
                bgcolor: 'background.neutral',
              }}
            >
              <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                {formatListItem(item)}
              </Typography>
            </Box>
          ))}
        </Stack>
      ) : (
        <Typography variant="body2" color="text.secondary">
          {emptyLabel}
        </Typography>
      )}
    </DetailCard>
  );
}

function UserAddressesCard({ addresses = [] }) {
  if (!addresses.length) {
    return (
      <DetailCard title="Addresses">
        <Typography variant="body2" color="text.secondary">
          No addresses.
        </Typography>
      </DetailCard>
    );
  }

  return (
    <DetailCard title="Addresses">
      <Stack spacing={2}>
        {addresses.map((address) => (
          <Box
            key={address.id}
            sx={{
              p: 2,
              borderRadius: 1.5,
              bgcolor: 'background.neutral',
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mb: 1.5 }}>
              <Typography variant="subtitle2">{address.fullName ?? '—'}</Typography>
              {address.isDefault ? (
                <Label variant="soft" color="info">
                  Default
                </Label>
              ) : null}
            </Stack>

            <DetailGrid columns={2}>
              <DetailItem label="Phone number" value={address.phoneNumber} />
              <DetailItem label="Address line 1" value={address.addressLine1} />
              <DetailItem label="Address line 2" value={address.addressLine2} />
              <DetailItem label="City" value={address.city} />
              <DetailItem label="State" value={address.state} />
              <DetailItem label="Postal code" value={address.postalCode} />
              <DetailItem label="Country" value={address.country} />
            </DetailGrid>
          </Box>
        ))}
      </Stack>
    </DetailCard>
  );
}

function SellerImagesCard({ images = [] }) {
  if (!images.length) {
    return (
      <DetailCard title="Images">
        <Typography variant="body2" color="text.secondary">
          No images.
        </Typography>
      </DetailCard>
    );
  }

  return (
    <DetailCard title="Images">
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
          },
        }}
      >
        {images.map((image) => (
          <Box
            key={image.id}
            sx={{
              p: 1.5,
              borderRadius: 1.5,
              bgcolor: 'background.neutral',
            }}
          >
            <Box
              component="img"
              src={image.imageUrl}
              alt={formatImageType(image.type)}
              sx={{
                width: '100%',
                height: 200,
                objectFit: 'cover',
                borderRadius: 1,
                bgcolor: 'background.paper',
              }}
            />

            <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" sx={{ mt: 1.5 }}>
              <Label variant="soft" color="default">
                {formatImageType(image.type)}
              </Label>

              {image.sortOrder != null ? (
                <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                  Order {image.sortOrder}
                </Typography>
              ) : null}
            </Stack>

            {image.imageUrl ? (
              <Link
                href={image.imageUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="caption"
                sx={{ display: 'inline-block', mt: 0.5, wordBreak: 'break-all' }}
              >
                Open full size
              </Link>
            ) : null}
          </Box>
        ))}
      </Box>
    </DetailCard>
  );
}

function sortImages(images = []) {
  return [...images].sort((left, right) => (left.sortOrder ?? 0) - (right.sortOrder ?? 0));
}

function getImageUrlByType(images = [], type) {
  const match = sortImages(images).find((image) => image.type === type);
  return match?.imageUrl ?? '';
}

function formatImageType(type) {
  if (!type) {
    return 'Image';
  }

  return type
    .replace(/Url$/, '')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (char) => char.toUpperCase())
    .trim();
}

function formatListItem(item) {
  if (typeof item === 'string') {
    return item;
  }

  if (item?.url) {
    return item.url;
  }

  if (item?.name || item?.label) {
    return item.name ?? item.label;
  }

  return JSON.stringify(item);
}

function getStatusColor(status) {
  if (['approved'].includes(status)) {
    return 'success';
  }

  if (['rejected', 'suspended'].includes(status)) {
    return 'error';
  }

  if (['draft', 'submitted', 'underReview'].includes(status)) {
    return 'warning';
  }

  return 'default';
}

function formatBillingCycle(cycle) {
  if (!cycle) {
    return '—';
  }

  return String(cycle)
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}
