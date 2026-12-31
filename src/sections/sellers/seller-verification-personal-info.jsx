import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export function SellerVerificationPersonalInfo({ personalInfo }) {
  const fields = [
    { icon: 'solar:user-bold', label: 'Full Name', value: personalInfo?.fullName },
    { icon: 'solar:letter-bold', label: 'Email', value: personalInfo?.email },
    { icon: 'solar:phone-bold', label: 'Phone Number', value: personalInfo?.phoneNumber },
    { icon: 'solar:map-point-bold', label: 'Address', value: personalInfo?.address },
  ];

  return (
    <Card>
      <CardHeader title="Personal Information" subheader="Onboarding details" />

      <Box
        sx={{
          p: 3,
          rowGap: 2.5,
          columnGap: 3,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
        }}
      >
        {fields.map((field) => (
          <InfoLine key={field.label} icon={field.icon} label={field.label} value={field.value} />
        ))}
      </Box>

      {personalInfo?.bio ? (
        <Box sx={{ px: 3, pb: 3 }}>
          <Typography variant="caption" sx={{ color: 'text.disabled', textTransform: 'uppercase' }}>
            Bio
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: 'pre-wrap' }}>
            {personalInfo.bio}
          </Typography>
        </Box>
      ) : null}
    </Card>
  );
}

// ----------------------------------------------------------------------

function InfoLine({ icon, label, value }) {
  return (
    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
      <Iconify icon={icon} sx={{ mt: 0.25, color: 'text.disabled', flexShrink: 0 }} />
      <Stack sx={{ minWidth: 0 }}>
        <Typography variant="caption" sx={{ color: 'text.disabled', textTransform: 'uppercase' }}>
          {label}
        </Typography>
        <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
          {value || '-'}
        </Typography>
      </Stack>
    </Box>
  );
}
