import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';

import { fNumber } from 'src/utils/format-number';

import { Iconify } from 'src/components/iconify';

import { SELLER_TYPE_LABELS } from './seller-verification-mock';

// ----------------------------------------------------------------------

export function SellerVerificationTypeDetails({ detail }) {
  if (!detail) return null;

  switch (detail.sellerType) {
    case 'private_seller':
      return <PrivateSellerDetails detail={detail} />;
    case 'influencer':
      return <InfluencerDetails detail={detail} />;
    case 'retailer_boutique':
      return <RetailerDetails detail={detail} />;
    case 'consignment_store':
      return <ConsignmentStoreDetails detail={detail} />;
    default:
      return null;
  }
}

// ----------------------------------------------------------------------

function SectionCard({ title, subheader, children }) {
  return (
    <Card>
      <CardHeader title={title} subheader={subheader} />
      <Box sx={{ p: 3, pt: 1 }}>{children}</Box>
    </Card>
  );
}

function InfoGrid({ items }) {
  return (
    <Box
      sx={{
        rowGap: 2.5,
        columnGap: 3,
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
      }}
    >
      {items.map((item) => (
        <Stack key={item.label}>
          <Typography
            variant="caption"
            sx={{ color: 'text.disabled', textTransform: 'uppercase' }}
          >
            {item.label}
          </Typography>
          <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
            {item.value || '-'}
          </Typography>
        </Stack>
      ))}
    </Box>
  );
}

function SocialList({ socialProfiles, only }) {
  const platforms = [
    { id: 'instagram', label: 'Instagram', icon: 'mdi:instagram' },
    { id: 'tiktok', label: 'TikTok', icon: 'ic:baseline-tiktok' },
    { id: 'youtube', label: 'YouTube', icon: 'mdi:youtube' },
    { id: 'pinterest', label: 'Pinterest', icon: 'mdi:pinterest' },
    { id: 'snapchat', label: 'Snapchat', icon: 'mdi:snapchat' },
  ].filter((platform) => (only ? only.includes(platform.id) : true));

  return (
    <Stack spacing={1.5}>
      {platforms.map((platform) => {
        const url = socialProfiles?.[platform.id];
        return (
          <Box key={platform.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Iconify icon={platform.icon} sx={{ color: 'text.disabled' }} />
            <Box sx={{ minWidth: 80 }}>
              <Typography variant="body2">{platform.label}</Typography>
            </Box>
            {url ? (
              <Link
                href={url}
                target="_blank"
                rel="noopener"
                variant="body2"
                sx={{ wordBreak: 'break-all' }}
              >
                {url}
              </Link>
            ) : (
              <Typography variant="body2" sx={{ color: 'text.disabled' }}>
                Not provided
              </Typography>
            )}
          </Box>
        );
      })}
    </Stack>
  );
}

function ReasonForJoining({ reason }) {
  if (!reason) return null;
  return (
    <>
      <Divider sx={{ my: 3, borderStyle: 'dashed' }} />
      <Stack>
        <Typography
          variant="caption"
          sx={{ color: 'text.disabled', textTransform: 'uppercase', mb: 0.5 }}
        >
          Reason for Joining
        </Typography>
        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
          {reason}
        </Typography>
      </Stack>
    </>
  );
}

// ----------------------------------------------------------------------
// A. Private Seller
// ----------------------------------------------------------------------

function PrivateSellerDetails({ detail }) {
  return (
    <SectionCard
      title={SELLER_TYPE_LABELS.private_seller}
      subheader="Identity & licensing details"
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Avatar src={detail.avatarUrl} alt={detail.name} sx={{ width: 64, height: 64 }} />
        <Stack>
          <Typography variant="subtitle1">{detail.name}</Typography>
          <Typography variant="body2" sx={{ color: 'text.disabled' }}>
            {detail.email}
          </Typography>
        </Stack>
      </Box>

      <InfoGrid
        items={[
          { label: 'License Number', value: detail.licenseNumber },
          { label: 'Address', value: detail.personalInfo?.address },
        ]}
      />

      <Divider sx={{ my: 3, borderStyle: 'dashed' }} />

      <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
        Social Profiles
      </Typography>
      <SocialList socialProfiles={detail.socialProfiles} />

      <ReasonForJoining reason={detail.reasonForJoining} />
    </SectionCard>
  );
}

// ----------------------------------------------------------------------
// B. Influencer
// ----------------------------------------------------------------------

function InfluencerDetails({ detail }) {
  const metrics = detail.metrics ?? {};

  return (
    <SectionCard title={SELLER_TYPE_LABELS.influencer} subheader="Social presence & audience">
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Avatar src={detail.avatarUrl} alt={detail.name} sx={{ width: 64, height: 64 }} />
        <Stack>
          <Typography variant="subtitle1">{detail.name}</Typography>
          <Typography variant="body2" sx={{ color: 'text.disabled' }}>
            {detail.email}
          </Typography>
        </Stack>
      </Box>

      <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
        Social Accounts
      </Typography>
      <SocialList socialProfiles={detail.socialProfiles} />

      <Divider sx={{ my: 3, borderStyle: 'dashed' }} />

      <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
        Audience Metrics
      </Typography>
      <InfoGrid
        items={[
          {
            label: 'Followers Count',
            value: metrics.followersCount != null ? fNumber(metrics.followersCount) : '-',
          },
          { label: 'Engagement Rate', value: metrics.engagementRate },
          { label: 'Content Quality', value: metrics.contentQuality },
          { label: 'Luxury Fashion Relevance', value: metrics.luxuryFashionRelevance },
          { label: 'Audience Location', value: metrics.audienceLocation },
        ]}
      />
    </SectionCard>
  );
}

// ----------------------------------------------------------------------
// C. Retailer & Boutique
// ----------------------------------------------------------------------

function RetailerDetails({ detail }) {
  const store = detail.store ?? {};

  return (
    <SectionCard title={SELLER_TYPE_LABELS.retailer_boutique} subheader="Storefront details">
      {store.photoUrl ? (
        <Box
          component="img"
          src={store.photoUrl}
          alt={store.name}
          sx={{
            width: '100%',
            maxHeight: 220,
            objectFit: 'cover',
            borderRadius: 1.5,
            mb: 3,
          }}
        />
      ) : null}

      <InfoGrid
        items={[
          { label: 'Store Name', value: store.name },
          { label: 'Store Email', value: store.email },
          { label: 'Store Address', value: store.address },
          { label: 'Business License', value: store.businessLicense },
        ]}
      />

      <Divider sx={{ my: 3, borderStyle: 'dashed' }} />

      <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
        Social Links
      </Typography>
      <SocialList socialProfiles={detail.socialProfiles} only={['instagram', 'tiktok', 'youtube']} />

      <ReasonForJoining reason={detail.reasonForJoining} />
    </SectionCard>
  );
}

// ----------------------------------------------------------------------
// D. Consignment Store
// ----------------------------------------------------------------------

function ConsignmentStoreDetails({ detail }) {
  const store = detail.store ?? {};
  const metrics = detail.additionalMetrics ?? {};

  return (
    <SectionCard title={SELLER_TYPE_LABELS.consignment_store} subheader="Storefront & operations">
      {store.photoUrl ? (
        <Box
          component="img"
          src={store.photoUrl}
          alt={store.name}
          sx={{
            width: '100%',
            maxHeight: 220,
            objectFit: 'cover',
            borderRadius: 1.5,
            mb: 3,
          }}
        />
      ) : null}

      <InfoGrid
        items={[
          { label: 'Store Name', value: store.name },
          { label: 'Store Email', value: store.email },
          { label: 'Store Address', value: store.address },
          { label: 'License Number', value: store.licenseNumber },
        ]}
      />

      <Divider sx={{ my: 3, borderStyle: 'dashed' }} />

      <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
        Social Accounts
      </Typography>
      <SocialList socialProfiles={detail.socialProfiles} />

      <Divider sx={{ my: 3, borderStyle: 'dashed' }} />

      <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
        Additional Metrics
      </Typography>
      <InfoGrid
        items={[
          { label: 'Years In Business', value: metrics.yearsInBusiness },
          { label: 'Authentication Process', value: metrics.authenticationProcess },
          { label: 'Store Capacity', value: metrics.storeCapacity },
          {
            label: 'Website',
            value: metrics.website ? (
              <Link href={metrics.website} target="_blank" rel="noopener" variant="body2">
                {metrics.website}
              </Link>
            ) : (
              '-'
            ),
          },
        ]}
      />

      {metrics.luxuryBrandsAccepted?.length ? (
        <Box sx={{ mt: 2.5 }}>
          <Typography
            variant="caption"
            sx={{ color: 'text.disabled', textTransform: 'uppercase', mb: 1, display: 'block' }}
          >
            Luxury Brands Accepted
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {metrics.luxuryBrandsAccepted.map((brand) => (
              <Chip key={brand} label={brand} size="small" />
            ))}
          </Box>
        </Box>
      ) : null}

      <ReasonForJoining reason={detail.reasonForJoining} />
    </SectionCard>
  );
}
