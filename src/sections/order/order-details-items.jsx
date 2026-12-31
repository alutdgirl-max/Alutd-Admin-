import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import ListItemText from '@mui/material/ListItemText';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { fCurrency } from 'src/utils/format-number';

import { Scrollbar } from 'src/components/scrollbar';

// ----------------------------------------------------------------------

export function OrderDetailsItems({
  sx,
  taxes,
  shipping,
  discount,
  couponDiscount,
  subtotal,
  payableAmount,
  currency,
  items = [],
  totalAmount,
  ...other
}) {
  const renderTotal = () => (
    <Box
      sx={{
        p: 3,
        gap: 2,
        display: 'flex',
        textAlign: 'right',
        typography: 'body2',
        alignItems: 'flex-end',
        flexDirection: 'column',
      }}
    >
      <TotalRow label="Subtotal" value={fCurrency(subtotal) || '-'} />
      <TotalRow
        label="Shipping"
        value={shipping ? fCurrency(shipping) : '-'}
        emphasize={!!shipping}
      />
      <TotalRow
        label="Discount"
        value={discount ? `- ${fCurrency(discount)}` : '-'}
        emphasize={!!discount}
        emphasizeColor="error.main"
      />
      {couponDiscount ? (
        <TotalRow
          label="Coupon discount"
          value={`- ${fCurrency(couponDiscount)}`}
          emphasize
          emphasizeColor="error.main"
        />
      ) : null}
      <TotalRow label="Taxes" value={taxes ? fCurrency(taxes) : '-'} />
      <TotalRow label="Payable" value={fCurrency(payableAmount ?? totalAmount) || '-'} strong />
      <Box sx={{ display: 'flex', typography: 'subtitle1' }}>
        <div>Final total{currency ? ` (${currency})` : ''}</div>
        <Box sx={{ width: 160 }}>{fCurrency(totalAmount) || '-'}</Box>
      </Box>
    </Box>
  );

  return (
    <Card sx={sx} {...other}>
      <CardHeader title="Order items" subheader={`${items.length} line item(s)`} />

      <Scrollbar>
        {items.map((item) => (
          <Box
            key={item.id}
            sx={[
              (theme) => ({
                p: 3,
                minWidth: 640,
                gap: 2,
                display: 'flex',
                alignItems: 'flex-start',
                borderBottom: `dashed 2px ${theme.vars.palette.background.neutral}`,
              }),
            ]}
          >
            <Avatar src={item.coverUrl} variant="rounded" sx={{ width: 64, height: 64 }} />

            <ListItemText
              primary={
                item.listingId ? (
                  <Link
                    component={RouterLink}
                    href={paths.dashboard.product.details(item.listingId)}
                    color="inherit"
                  >
                    {item.name}
                  </Link>
                ) : (
                  item.name
                )
              }
              secondary={
                <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                  {item.brand || item.category ? (
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {[item.brand, item.category].filter(Boolean).join(' · ')}
                    </Typography>
                  ) : null}
                  {item.sku ? (
                    <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                      SKU: {item.sku}
                    </Typography>
                  ) : null}
                  {item.description ? (
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {item.description}
                    </Typography>
                  ) : null}
                  {item.sellerProfileId ? (
                    <Link
                      component={RouterLink}
                      href={paths.dashboard.sellers.detail(item.sellerProfileId)}
                      variant="caption"
                    >
                      View seller
                    </Link>
                  ) : null}
                </Stack>
              }
              slotProps={{
                primary: { sx: { typography: 'subtitle2' } },
              }}
            />

            <Stack spacing={0.5} sx={{ alignItems: 'flex-end', minWidth: 120 }}>
              <Typography variant="body2">x{item.quantity}</Typography>
              <Typography variant="subtitle2">{fCurrency(item.finalLineTotal ?? item.price)}</Typography>
              {item.price !== item.finalLineTotal ? (
                <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                  @ {fCurrency(item.price)}
                </Typography>
              ) : null}
            </Stack>
          </Box>
        ))}
      </Scrollbar>

      <Divider sx={{ borderStyle: 'dashed' }} />

      {renderTotal()}
    </Card>
  );
}

function TotalRow({ label, value, emphasize, emphasizeColor = 'text.primary', strong }) {
  return (
    <Box sx={{ display: 'flex', ...(strong && { typography: 'subtitle2' }) }}>
      <Box sx={{ color: 'text.secondary' }}>{label}</Box>
      <Box sx={{ width: 160, ...(emphasize && { color: emphasizeColor }) }}>{value}</Box>
    </Box>
  );
}
