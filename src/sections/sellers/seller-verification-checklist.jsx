import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Checkbox from '@mui/material/Checkbox';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import FormControlLabel from '@mui/material/FormControlLabel';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { CHECKLIST_BY_TYPE, RISK_SCORE_OPTIONS } from './seller-verification-mock';

// ----------------------------------------------------------------------

export function SellerVerificationChecklist({
  sellerType,
  checkedItems,
  riskScore,
  showRiskScore = false,
  onToggleItem,
  onChangeRiskScore,
}) {
  const items = CHECKLIST_BY_TYPE[sellerType] ?? [];

  const completedCount = items.filter((item) => checkedItems?.[item.id]).length;

  return (
    <Card>
      <CardHeader
        title="Verification Checklist"
        subheader={`${completedCount} of ${items.length} completed`}
      />

      <Stack spacing={0.5} sx={{ px: 3, py: 2 }}>
        {items.map((item) => (
          <FormControlLabel
            key={item.id}
            control={
              <Checkbox
                checked={!!checkedItems?.[item.id]}
                onChange={(event) => onToggleItem?.(item.id, event.target.checked)}
              />
            }
            label={item.label}
          />
        ))}
      </Stack>

      {showRiskScore ? (
        <>
          <Divider sx={{ borderStyle: 'dashed' }} />

          <Box sx={{ px: 3, py: 2.5 }}>
            <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
              Risk Score
            </Typography>

            <ToggleButtonGroup
              exclusive
              size="small"
              value={riskScore ?? null}
              onChange={(_, value) => {
                if (value !== null) onChangeRiskScore?.(value);
              }}
              fullWidth
            >
              {RISK_SCORE_OPTIONS.map((option) => (
                <ToggleButton
                  key={option.value}
                  value={option.value}
                  sx={{
                    textTransform: 'capitalize',
                    '&.Mui-selected': {
                      color: (theme) => theme.palette[option.color].main,
                      borderColor: (theme) => theme.palette[option.color].main,
                      backgroundColor: (theme) =>
                        theme.palette[option.color].lighter ?? 'transparent',
                    },
                  }}
                >
                  {option.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>
        </>
      ) : null}
    </Card>
  );
}
