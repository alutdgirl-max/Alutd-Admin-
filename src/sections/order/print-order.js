import { fDateTime } from 'src/utils/format-time';
import { fCurrency } from 'src/utils/format-number';

import { CONFIG } from 'src/global-config';

// ----------------------------------------------------------------------

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function humanize(value) {
  if (!value) return '';

  const spaced = String(value)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim();

  if (!spaced) return '';

  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function money(value) {
  if (value == null || value === '' || Number(value) === 0) return '—';

  return fCurrency(value, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '—';
}

function formatIssued(value) {
  return value ? fDateTime(value, 'DD MMM YYYY · h:mm A') : '';
}

function formatCreated(value) {
  return value ? fDateTime(value, 'DD MMM YYYY, h:mm A') : '';
}

function productTitle(item) {
  return [item.brand, item.title].filter(Boolean).join(' · ') || item.name || '—';
}

function productStatusLabel(status) {
  if (!status) return '';

  const label = humanize(status);
  return /listing/i.test(label) ? label : `${label} listing`;
}

function sellerLine(seller) {
  if (!seller) return '';

  return [seller.fullName || seller.name, seller.storeName]
    .filter(Boolean)
    .filter((value, index, list) => list.indexOf(value) === index)
    .join(' · ');
}

function personColumn(title, person) {
  if (!person) {
    return `
      <div class="col">
        <div class="section-label">${escapeHtml(title)}</div>
        <div class="muted">—</div>
      </div>
    `;
  }

  const primary = person.fullName || person.name || person.storeName || '—';
  const secondary =
    person.storeName && person.storeName !== primary ? person.storeName : '';

  return `
    <div class="col">
      <div class="section-label">${escapeHtml(title)}</div>
      <div class="person-name">${escapeHtml(primary)}</div>
      ${secondary ? `<div class="person-meta">${escapeHtml(secondary)}</div>` : ''}
      ${person.email ? `<div class="person-meta">${escapeHtml(person.email)}</div>` : ''}
      ${person.phoneNumber ? `<div class="person-meta">${escapeHtml(person.phoneNumber)}</div>` : ''}
    </div>
  `;
}

function sellerColumn(sellers) {
  if (!sellers.length) {
    return personColumn('Seller', null);
  }

  return `
    <div class="col">
      <div class="section-label">Seller</div>
      ${sellers
        .map((seller) => {
          const primary = seller.fullName || seller.name || seller.storeName || '—';
          const secondary = seller.storeName && seller.storeName !== primary ? seller.storeName : '';

          return `
            <div class="seller-block">
              <div class="person-name">${escapeHtml(primary)}</div>
              ${secondary ? `<div class="person-meta">${escapeHtml(secondary)}</div>` : ''}
              ${seller.email ? `<div class="person-meta">${escapeHtml(seller.email)}</div>` : ''}
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

function detailLine(label, value, stacked) {
  if (!value) return '';

  if (stacked) {
    return `
      <div class="detail-line stacked">
        <div>${escapeHtml(label)}:</div>
        <div>${escapeHtml(value)}</div>
      </div>
    `;
  }

  return `<div class="detail-line">${escapeHtml(label)}: ${escapeHtml(value)}</div>`;
}

function buildPrintHtml(order) {
  const items = order?.items ?? [];
  const sellers = order?.sellers?.length ? order.sellers : order?.seller ? [order.seller] : [];
  const buyer = order?.buyer || order?.customer;
  const issuedAt = formatIssued(order?.createdAt);
  const generatedAt = formatIssued(new Date());

  const itemRows = items.length
    ? items
        .map((item) => {
          const sellerLabel = sellerLine(item.seller);

          return `
            <tr>
              <td>
                <div class="item-name">${escapeHtml(productTitle(item))}</div>
                ${item.productStatus ? `<div class="item-status">${escapeHtml(productStatusLabel(item.productStatus))}</div>` : ''}
                ${sellerLabel ? `<div class="item-seller">Seller: ${escapeHtml(sellerLabel)}</div>` : ''}
              </td>
              <td>${escapeHtml(item.sku || '—')}</td>
              <td class="right">${escapeHtml(item.quantity ?? 0)}</td>
              <td class="right">${escapeHtml(money(item.price))}</td>
              <td class="right">${escapeHtml(money(item.finalLineTotal ?? item.price))}</td>
            </tr>`;
        })
        .join('')
    : `<tr><td colspan="5" class="muted">No items</td></tr>`;

  return `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Invoice ${escapeHtml(order?.orderNumber || '')}</title>
        <style>
          @page { size: A4; margin: 14mm; }
          * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          body {
            margin: 0;
            color: #1c252e;
            background: #fff;
            font-family: Inter, "Public Sans", Arial, Helvetica, sans-serif;
            font-size: 13px;
            line-height: 1.5;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 28px;
          }
          .brand-name {
            margin: 0;
            font-size: 34px;
            font-weight: 800;
            letter-spacing: -0.04em;
            color: #1c252e;
          }
          .brand-sub {
            margin: 4px 0 0;
            color: #919eab;
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 0.12em;
            text-transform: uppercase;
          }
          .invoice-title {
            margin: 0;
            font-size: 28px;
            font-weight: 800;
            letter-spacing: 0.08em;
            text-align: right;
            color: #1c252e;
          }
          .invoice-meta {
            margin: 6px 0 0;
            color: #637381;
            font-size: 12px;
            text-align: right;
          }
          .status-banner {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 16px;
            margin-bottom: 28px;
            border-radius: 8px;
            background: #f4f6f8;
          }
          .status-banner .section-label { margin: 0; }
          .status-value {
            font-size: 12px;
            font-weight: 800;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            color: #1c252e;
          }
          .grid {
            display: flex;
            gap: 40px;
            margin-bottom: 36px;
          }
          .col { flex: 1; min-width: 0; }
          .section-label {
            margin-bottom: 10px;
            color: #3366ff;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.08em;
            text-transform: uppercase;
          }
          .person-name {
            font-size: 14px;
            font-weight: 700;
            color: #1c252e;
          }
          .person-meta,
          .item-status,
          .item-seller,
          .muted {
            color: #637381;
            font-size: 12px;
          }
          .seller-block + .seller-block { margin-top: 12px; }
          .detail-line { margin: 2px 0; color: #1c252e; }
          .detail-line.stacked { margin-bottom: 6px; }
          .summary-head { margin-bottom: 10px; }
          table { width: 100%; border-collapse: collapse; }
          thead th {
            padding: 12px 10px;
            background: #f4f6f8;
            color: #1c252e;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.06em;
            text-transform: uppercase;
            text-align: left;
          }
          thead th:first-child { border-radius: 8px 0 0 8px; }
          thead th:last-child { border-radius: 0 8px 8px 0; }
          tbody td {
            padding: 16px 10px;
            border-bottom: 1px solid #e9ecef;
            vertical-align: top;
          }
          .item-name { font-weight: 700; margin-bottom: 2px; }
          .right { text-align: right; }
          .totals {
            width: 280px;
            margin: 20px 0 0 auto;
          }
          .totals-row {
            display: flex;
            justify-content: space-between;
            margin: 8px 0;
            color: #1c252e;
          }
          .totals-row.total {
            margin-top: 10px;
            padding-top: 10px;
            border-top: 2px solid #3366ff;
            font-size: 14px;
            font-weight: 800;
          }
          .footer {
            margin-top: 48px;
            padding-top: 16px;
            border-top: 1px solid #e9ecef;
            color: #637381;
            font-size: 12px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <p class="brand-name">${escapeHtml(CONFIG.appName)}</p>
            <p class="brand-sub">Order invoice</p>
          </div>
          <div>
            <p class="invoice-title">INVOICE</p>
            <p class="invoice-meta">${escapeHtml(order?.orderNumber || '—')}</p>
            ${issuedAt ? `<p class="invoice-meta">Issued ${escapeHtml(issuedAt)}</p>` : ''}
          </div>
        </div>

        <div class="status-banner">
          <div class="section-label">Payment status</div>
          <div class="status-value">${escapeHtml(order?.paymentStatus || '—')}</div>
        </div>

        <div class="grid">
          ${personColumn('Bill to', buyer)}
          ${sellerColumn(sellers)}
          <div class="col">
            <div class="section-label">Order details</div>
            ${detailLine('Order number', order?.orderNumber, true)}
            ${detailLine('Created', formatCreated(order?.createdAt))}
            ${detailLine('Order status', humanize(order?.status))}
            ${detailLine('Payment provider', humanize(order?.payment?.provider))}
            ${detailLine('Currency', order?.currency)}
          </div>
        </div>

        <div class="section-label summary-head">Order summary</div>
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th class="right">Qty</th>
              <th class="right">Unit price</th>
              <th class="right">Amount</th>
            </tr>
          </thead>
          <tbody>${itemRows}</tbody>
        </table>

        <div class="totals">
          <div class="totals-row"><span>Subtotal</span><span>${escapeHtml(money(order?.subtotal))}</span></div>
          <div class="totals-row"><span>Shipping</span><span>${escapeHtml(
            `${money(order?.shipping)}${
              order?.shippingPayer
                ? ` · (paid by ${String(order.shippingPayer).toLowerCase()})`
                : ''
            }`
          )}</span></div>
          ${(() => {
            const couponAmount = Number(order?.couponDiscount) || 0;
            const totalDiscount = Number(order?.discount) || 0;
            const itemDiscount = Number(order?.itemDiscount) || 0;
            const otherDiscount =
              itemDiscount || Math.max(0, Number((totalDiscount - couponAmount).toFixed(2)));
            const commission = (order?.items || []).reduce(
              (sum, item) => sum + (Number(item.commissionAmount) || 0),
              0
            );
            const sellerAmount = (order?.items || []).reduce(
              (sum, item) => sum + (Number(item.finalLineTotal) || 0),
              0
            );

            return [
              otherDiscount
                ? `<div class="totals-row"><span>Discount</span><span>${escapeHtml(`- ${money(otherDiscount)}`)}</span></div>`
                : '',
              couponAmount
                ? `<div class="totals-row"><span>Coupon discount</span><span>${escapeHtml(`- ${money(couponAmount)}`)}</span></div>`
                : '',
              order?.appliedCouponCode
                ? `<div class="totals-row"><span>Coupon</span><span>${escapeHtml(order.appliedCouponCode)}</span></div>`
                : '',
              `<div class="totals-row"><span>Taxes</span><span>${escapeHtml(money(order?.taxes))}</span></div>`,
              commission
                ? `<div class="totals-row"><span>Commission</span><span>${escapeHtml(`- ${money(commission)}`)}</span></div>`
                : '',
              `<div class="totals-row total"><span>Amount${
                order?.currency ? ` (${escapeHtml(order.currency)})` : ''
              }</span><span>${escapeHtml(
                money(sellerAmount || order?.payableAmount || order?.totalAmount)
              )}</span></div>`,
            ].join('');
          })()}
        </div>

        ${
          order?.cancellationReason
            ? `<div style="margin-top:24px;"><div class="section-label">Cancellation</div><div>${escapeHtml(order.cancellationReason)}</div></div>`
            : ''
        }

        <div class="footer">
          <div>Thank you for your order.</div>
          <div>Generated ${escapeHtml(generatedAt)}</div>
        </div>
      </body>
    </html>
  `;
}

export function printOrderDetails(order) {
  const html = buildPrintHtml(order);
  const iframe = document.createElement('iframe');

  iframe.setAttribute('title', 'Print order');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';

  document.body.appendChild(iframe);

  const frameWindow = iframe.contentWindow;
  const frameDocument = frameWindow?.document;

  if (!frameWindow || !frameDocument) {
    iframe.remove();
    throw new Error('Unable to create the print view.');
  }

  frameDocument.open();
  frameDocument.write(html);
  frameDocument.close();

  const cleanup = () => {
    iframe.remove();
  };

  const triggerPrint = () => {
    frameWindow.focus();
    frameWindow.print();
    setTimeout(cleanup, 500);
  };

  setTimeout(triggerPrint, 300);
}
