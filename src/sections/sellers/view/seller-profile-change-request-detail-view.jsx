import { useMemo, useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import CardHeader from '@mui/material/CardHeader';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { fDateTime } from 'src/utils/format-time';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetSellerProfileChangeRequestQuery } from 'src/redux/api/seller-profile-change-requests-api';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { EmptyContent } from 'src/components/empty-content';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { SellerProfileChangeRequestStatusDialog } from 'src/sections/sellers/seller-profile-change-request-status-dialog';
import {
  getChangeRequestSellerInfo,
  getChangeRequestStatusColor,
  getChangeRequestStatusLabel,
  getChangeRequestFieldChanges,
} from 'src/sections/sellers/seller-profile-change-request-utils';

// ----------------------------------------------------------------------

export function SellerProfileChangeRequestDetailView({ id }) {
  const { data: request, isLoading, isError } = useGetSellerProfileChangeRequestQuery(id, {
    skip: !id,
  });

  const [statusDialog, setStatusDialog] = useState({ open: false, mode: 'approve' });

  const sellerInfo = useMemo(() => getChangeRequestSellerInfo(request), [request]);
  const fieldChanges = useMemo(() => getChangeRequestFieldChanges(request), [request]);

  const heading = sellerInfo.sellerName !== '—' ? sellerInfo.sellerName : 'Change request';
  const isPending = request?.status === 'pending';

  const handleOpenApprove = useCallback(() => {
    setStatusDialog({ open: true, mode: 'approve' });
  }, []);

  const handleOpenReject = useCallback(() => {
    setStatusDialog({ open: true, mode: 'reject' });
  }, []);

  const handleCloseStatusDialog = useCallback(() => {
    setStatusDialog({ open: false, mode: 'approve' });
  }, []);

  if (isError && !isLoading) {
    return (
      <DashboardContent>
        <EmptyContent
          filled
          title="Change request not found"
          description="The profile change request you are looking for does not exist or was removed."
          action={
            <Button
              component={RouterLink}
              href={paths.dashboard.sellers.profileChangeRequests.list}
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

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading={isLoading ? 'Loading…' : heading}
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Sellers', href: paths.dashboard.sellers.root },
          {
            name: 'Profile change requests',
            href: paths.dashboard.sellers.profileChangeRequests.list,
          },
          { name: isLoading ? 'Loading…' : 'Details' },
        ]}
        action={
          !isLoading && request && isPending ? (
            <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
              <Button
                variant="contained"
                color="success"
                startIcon={<Iconify icon="solar:check-circle-bold" />}
                onClick={handleOpenApprove}
              >
                Approve
              </Button>

              <Button
                variant="outlined"
                color="error"
                startIcon={<Iconify icon="solar:close-circle-bold" />}
                onClick={handleOpenReject}
              >
                Reject
              </Button>
            </Stack>
          ) : null
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardHeader title="Seller" />

            <Stack spacing={2} sx={{ p: 3, pt: 0 }}>
              {isLoading ? (
                <>
                  <Skeleton variant="circular" width={64} height={64} />
                  <Skeleton width="60%" />
                  <Skeleton width="80%" />
                </>
              ) : (
                <>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar alt={sellerInfo.sellerName} src={sellerInfo.avatarUrl} sx={{ width: 64, height: 64 }} />

                    <Stack spacing={0.5}>
                      {sellerInfo.sellerProfileId ? (
                        <Link
                          component={RouterLink}
                          href={paths.dashboard.sellers.detail(sellerInfo.sellerProfileId)}
                          variant="subtitle1"
                          color="inherit"
                        >
                          {sellerInfo.sellerName}
                        </Link>
                      ) : (
                        <Typography variant="subtitle1">{sellerInfo.sellerName}</Typography>
                      )}

                      {sellerInfo.sellerEmail ? (
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          {sellerInfo.sellerEmail}
                        </Typography>
                      ) : null}
                    </Stack>
                  </Stack>

                  {sellerInfo.sellerProfileId ? (
                    <Button
                      component={RouterLink}
                      href={paths.dashboard.sellers.detail(sellerInfo.sellerProfileId)}
                      variant="outlined"
                      startIcon={<Iconify icon="solar:eye-bold" />}
                    >
                      View seller profile
                    </Button>
                  ) : null}
                </>
              )}
            </Stack>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={3}>
            <Card>
              <CardHeader
                title="Request details"
                action={
                  !isLoading && request ? (
                    <Label variant="soft" color={getChangeRequestStatusColor(request.status)}>
                      {getChangeRequestStatusLabel(request.status)}
                    </Label>
                  ) : null
                }
              />

              <Stack spacing={2} sx={{ p: 3, pt: 0 }}>
                {isLoading ? (
                  <>
                    <Skeleton width="40%" />
                    <Skeleton width="50%" />
                    <Skeleton width="45%" />
                  </>
                ) : (
                  <>
                    <DetailRow label="Submitted" value={fDateTime(request.createdAt)} />
                    <DetailRow
                      label="Reviewed"
                      value={request.reviewedAt ? fDateTime(request.reviewedAt) : '—'}
                    />
                    <DetailRow
                      label="Reviewed by"
                      value={request.reviewedByUser?.fullName ?? request.reviewedByUser?.email ?? '—'}
                    />
                    <DetailRow label="Review notes" value={request.reviewNotes || '—'} />
                    <DetailRow label="Rejection reason" value={request.rejectionReason || '—'} />
                  </>
                )}
              </Stack>
            </Card>

            <Card>
              <CardHeader title="Requested changes" subheader="Current values vs requested values" />

              <Box sx={{ px: 3, pb: 3 }}>
                {isLoading ? (
                  <Skeleton height={160} />
                ) : fieldChanges.length ? (
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Field</TableCell>
                        <TableCell>Current</TableCell>
                        <TableCell>Requested</TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {fieldChanges.map((change) => (
                        <TableRow key={change.field}>
                          <TableCell>{change.label}</TableCell>
                          <TableCell sx={{ color: 'text.secondary' }}>{change.currentValue}</TableCell>
                          <TableCell>{change.requestedValue}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    No requested field changes found.
                  </Typography>
                )}
              </Box>
            </Card>
          </Stack>
        </Grid>
      </Grid>

      <SellerProfileChangeRequestStatusDialog
        open={statusDialog.open}
        onClose={handleCloseStatusDialog}
        mode={statusDialog.mode}
        request={request}
      />
    </DashboardContent>
  );
}

function DetailRow({ label, value }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0.5, sm: 2 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary', minWidth: 140 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ flex: 1 }}>
        {value}
      </Typography>
    </Stack>
  );
}
