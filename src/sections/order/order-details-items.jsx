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

import { Label } from 'src/components/label';
import { Scrollbar } from 'src/components/scrollbar';

// ----------------------------------------------------------------------

export function OrderDetailsItems({
  sx,
  taxes,
  shipping,
  shippingPayer,
  discount,
  couponDiscount,
  itemDiscount,
  subtotal,
  payableAmount,
  currency,
  items = [],
  totalAmount,
  ...other
}) {
  const totalCommission = items.reduce(
    (sum, item) => sum + (Number(item.commissionAmount) || 0),
    0
  );
  const sellerAmount = items.reduce(
    (sum, item) => sum + (Number(item.finalLineTotal) || 0),
    0
  );

  const couponAmount = Number(couponDiscount) || 0;
  const totalDiscount = Number(discount) || 0;
  const explicitItemDiscount = Number(itemDiscount) || 0;
  const otherDiscount =
    explicitItemDiscount ||
    Math.max(0, Number((totalDiscount - couponAmount).toFixed(2)));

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
      {otherDiscount ? (
        <TotalRow
          label="Discount"
          value={`- ${fCurrency(otherDiscount)}`}
          emphasize
          emphasizeColor="error.main"
        />
      ) : null}
      {couponAmount ? (
        <TotalRow
          label="Coupon discount"
          value={`- ${fCurrency(couponAmount)}`}
          emphasize
          emphasizeColor="error.main"
        />
      ) : null}
      <TotalRow label="Taxes" value={taxes ? fCurrency(taxes) : '-'} />
      {totalCommission ? (
        <TotalRow
          label="Commission"
          value={`- ${fCurrency(totalCommission)}`}
          emphasize
          emphasizeColor="error.main"
        />
      ) : null}
      <Box sx={{ display: 'flex', gap: 2, typography: 'subtitle1' }}>
        <Box sx={{ pr: 2 }}>Amount{currency ? ` (${currency})` : ''}</Box>
        <Box sx={{ width: 160 }}>
          {fCurrency(sellerAmount || payableAmount || totalAmount) || '-'}
        </Box>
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
                    {item.title || item.name}
                  </Link>
                ) : (
                  item.title || item.name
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
                  {item.productStatus ? (
                    <Label variant="soft" color="default" sx={{ width: 'fit-content' }}>
                      {item.productStatus}
                    </Label>
                  ) : null}
                  {item.description ? (
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {item.description}
                    </Typography>
                  ) : null}
                  {item.seller?.storeName || item.seller?.name || item.seller?.email ? (
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Seller:{' '}
                      {[item.seller.storeName, item.seller.name || item.seller.fullName, item.seller.email]
                        .filter(Boolean)
                        .filter((value, index, list) => list.indexOf(value) === index)
                        .join(' · ')}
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

            <Stack spacing={0.5} sx={{ alignItems: 'flex-end', minWidth: 140 }}>
              <Typography variant="body2">x{item.quantity}</Typography>
              <Typography variant="subtitle2">
                {fCurrency(item.finalLineTotal ?? item.price)}
              </Typography>
              {item.price !== item.finalLineTotal ? (
                <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                  @ {fCurrency(item.price)}
                </Typography>
              ) : null}
              {(item.appliedCoupons?.length
                ? item.appliedCoupons
                : item.couponDiscount || item.appliedCouponCode
                  ? [
                      {
                        id: `${item.id}-coupon`,
                        code: item.appliedCouponCode,
                        couponDiscount: item.couponDiscount,
                      },
                    ]
                  : []
              ).map((coupon) => (
                <Typography
                  key={coupon.id || coupon.code}
                  variant="caption"
                  sx={{ color: 'error.main', whiteSpace: 'nowrap' }}
                >
                  Coupon
                  {coupon.code ? ` ${coupon.code}` : ''}
                  {coupon.couponDiscount
                    ? ` · - ${fCurrency(coupon.couponDiscount)}`
                    : ''}
                </Typography>
              ))}
              {item.commissionPerc != null ? (
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Commission {item.commissionPerc}%
                </Typography>
              ) : null}
              {item.commissionAmount != null ? (
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {fCurrency(item.commissionAmount)}
                </Typography>
              ) : null}
              {item.shippingPrice || item.shippingPayer ? (
                <Typography
                  variant="caption"
                  sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}
                >
                  Shipping {fCurrency(item.shippingPrice ?? 0) || '$0'}
                  {shippingPayerLabel(item.shippingPayer) ? (
                    <Box
                      component="span"
                      sx={{ ml: 0.5, fontStyle: 'italic', color: 'text.disabled' }}
                    >
                      {shippingPayerLabel(item.shippingPayer)}
                    </Box>
                  ) : null}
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

function TotalRow({
  label,
  labelHint,
  value,
  emphasize,
  emphasizeColor = 'text.primary',
  strong,
  valueWidth = 160,
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        gap: 2,
        alignItems: 'flex-start',
        ...(strong && { typography: 'subtitle2' }),
      }}
    >
      <Box sx={{ color: 'text.secondary', pr: 2, textAlign: 'right' }}>
        <Box component="div">{label}</Box>
        {labelHint ? (
          <Box
            component="div"
            sx={{
              mt: 0.5,
              typography: 'caption',
              fontStyle: 'italic',
              color: 'text.disabled',
              whiteSpace: 'nowrap',
            }}
          >
            {labelHint}
          </Box>
        ) : null}
      </Box>
      <Box sx={{ width: valueWidth, ...(emphasize && { color: emphasizeColor }) }}>{value}</Box>
    </Box>
  );
}

function shippingPayerLabel(payer) {
  if (!payer) return '';
  const normalized = String(payer).toLowerCase();
  if (normalized === 'buyer') return '(paid by buyer)';
  if (normalized === 'seller') return '(paid by seller)';
  return `(paid by ${payer})`;
}
