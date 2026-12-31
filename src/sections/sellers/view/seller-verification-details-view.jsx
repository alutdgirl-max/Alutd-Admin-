import { useMemo, useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { fDate } from 'src/utils/format-time';

import { DashboardContent } from 'src/layouts/dashboard';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { EmptyContent } from 'src/components/empty-content';

import { SellerVerificationChecklist } from '../seller-verification-checklist';
import { SellerVerificationTypeDetails } from '../seller-verification-type-details';
import { SellerVerificationPersonalInfo } from '../seller-verification-personal-info';
import { SellerVerificationDecisionCard } from '../seller-verification-decision-card';
import { SellerVerificationDocumentViewer } from '../seller-verification-document-viewer';
import {
  SELLER_TYPE_LABELS,
  getSellerVerificationDetail,
  SELLER_VERIFICATION_STATUS_OPTIONS,
} from '../seller-verification-mock';

// ----------------------------------------------------------------------

export function SellerVerificationDetailsView({ id }) {
  const router = useRouter();

  const initialDetail = useMemo(() => getSellerVerificationDetail(id), [id]);

  const [detail, setDetail] = useState(initialDetail);
  const [checkedItems, setCheckedItems] = useState({});

  const handleToggleChecklistItem = useCallback((itemId, checked) => {
    setCheckedItems((prev) => ({ ...prev, [itemId]: checked }));
  }, []);

  const handleChangeRiskScore = useCallback((value) => {
    setDetail((prev) => (prev ? { ...prev, riskScore: value } : prev));
  }, []);

  const handleApprove = useCallback(() => {
    setDetail((prev) => (prev ? { ...prev, status: 'verified' } : prev));
    toast.success('Seller approved');
    router.push(paths.dashboard.sellers.verification);
  }, [router]);

  const handleReject = useCallback(() => {
    setDetail((prev) => (prev ? { ...prev, status: 'rejected' } : prev));
    toast.success('Seller rejected');
    router.push(paths.dashboard.sellers.verification);
  }, [router]);

  if (!detail) {
    return (
      <DashboardContent>
        <EmptyContent
          title="Seller not found"
          description="The verification record you are looking for could not be located."
          action={
            <Button
              component={RouterLink}
              href={paths.dashboard.sellers.verification}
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

  const statusMeta = SELLER_VERIFICATION_STATUS_OPTIONS.find(
    (option) => option.value === detail.status
  );

  const showRiskScore = detail.sellerType === 'private_seller';

  return (
    <DashboardContent>
      <Box
        sx={{
          gap: 3,
          display: 'flex',
          mb: { xs: 3, md: 5 },
          flexDirection: { xs: 'column', md: 'row' },
        }}
      >
        <Box sx={{ gap: 1, display: 'flex', alignItems: 'flex-start' }}>
          <IconButton component={RouterLink} href={paths.dashboard.sellers.verification}>
            <Iconify icon="eva:arrow-ios-back-fill" />
          </IconButton>

          <Stack spacing={0.5}>
            <Box sx={{ gap: 1, display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}>
              <Typography variant="h4">{detail.name}</Typography>
              <Label variant="soft" color={statusMeta?.color ?? 'default'}>
                {statusMeta?.label ?? detail.status}
              </Label>
              <Label variant="outlined" color="info">
                {SELLER_TYPE_LABELS[detail.sellerType] ?? detail.sellerType}
              </Label>
            </Box>

            <Typography variant="body2" sx={{ color: 'text.disabled' }}>
              Applied on {fDate(detail.applicationDate)} • {detail.country}
            </Typography>
          </Stack>
        </Box>
      </Box>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={3}>
            <SellerVerificationPersonalInfo personalInfo={detail.personalInfo} />

            <SellerVerificationTypeDetails detail={detail} />

            <SellerVerificationDocumentViewer
              sellerType={detail.sellerType}
              documents={detail.documents}
            />
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={3}>
            <SellerVerificationChecklist
              sellerType={detail.sellerType}
              checkedItems={checkedItems}
              riskScore={detail.riskScore}
              showRiskScore={showRiskScore}
              onToggleItem={handleToggleChecklistItem}
              onChangeRiskScore={handleChangeRiskScore}
            />

            <SellerVerificationDecisionCard
              sellerType={detail.sellerType}
              onApprove={handleApprove}
              onReject={handleReject}
            />
          </Stack>
        </Grid>
      </Grid>
    </DashboardContent>
  );
}
