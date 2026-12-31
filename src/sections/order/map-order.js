import { resolveProfileImageUrl } from 'src/utils/profile-image';

export function mapOrderRow(order) {
  const buyer = pickBuyer(order);
  const subOrders = mapSubOrders(order).map((subOrder) => ({
    ...subOrder,
    items: subOrder.items.map(({ _raw, ...item }) => item),
  }));
  const orderItems = order.items ?? order.orderItems ?? [];
  const calculationItems = order.calculation?.items ?? [];
  const flattenedSubOrderItems = subOrders.flatMap((subOrder) => subOrder.items);

  const items = flattenedSubOrderItems.length
    ? flattenedSubOrderItems
    : (orderItems.length ? orderItems : calculationItems).map((item, index) =>
        mapOrderItem(order, item, index)
      );
  const sellers = uniqueSellers(items);

  const totalQuantity =
    order.itemCount ??
    order.totalQuantity ??
    items.reduce((sum, item) => sum + (item.quantity || 0), 0);

  const payment = order.payment ?? {};
  const orderShipping = normalizeShipping(order.shipping);
  const itemsShippingTotal = items.reduce((sum, item) => sum + (Number(item.shippingPrice) || 0), 0);
  const shippingAmount =
    Number(order.shippingAmount) ||
    orderShipping.price ||
    itemsShippingTotal ||
    0;
  const shippingPayer =
    orderShipping.payer ||
    items.find((item) => item.shippingPayer)?.shippingPayer ||
    null;

  return {
    id: order.id,
    userId: order.userId,
    orderNumber: order.orderNumber ?? order.number ?? order.id,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    status: order.status ?? '—',
    paymentStatus: order.paymentStatus ?? '—',
    currency: order.currency ?? 'USD',
    taxes: order.taxAmount ?? order.taxes ?? 0,
    shipping: shippingAmount,
    shippingPayer,
    shippingCompany: orderShipping.company,
    discount: order.totalDiscount ?? order.discount ?? 0,
    couponDiscount: order.couponDiscount ?? 0,
    itemDiscount: order.itemDiscount ?? 0,
    subtotal: order.subtotal ?? order.payableAmount ?? order.finalTotal ?? 0,
    payableAmount: order.payableAmount ?? order.finalTotal ?? 0,
    totalAmount: order.finalTotal ?? order.payableAmount ?? order.totalAmount ?? 0,
    appliedCouponId: order.appliedCouponId,
    appliedCouponCode: order.appliedCouponCode,
    appliedCoupons: mapAppliedCoupons(order),
    totalQuantity,
    items,
    subOrders,
    buyer,
    customer: buyer,
    sellers,
    seller: sellers[0] ?? null,
    payment: {
      provider: payment.provider,
      reference: payment.reference,
      intentId: payment.intentId,
      providerStatus: payment.providerStatus,
      confirmedAt: payment.confirmedAt,
      failureReason: payment.failureReason,
      refundReference: payment.refundReference,
      cardType: payment.provider ?? order.paymentStatus ?? '—',
      cardNumber: payment.reference ?? payment.intentId ?? '—',
    },
    cancelledAt: order.cancelledAt,
    cancellationReason: order.cancellationReason,
    history: {
      orderTime: order.createdAt,
      paymentTime: payment.confirmedAt,
      deliveryTime: order.deliveredAt,
      completionTime: order.completedAt,
      cancelledAt: order.cancelledAt,
      timeline: buildTimeline(order, payment),
    },
  };
}

function mapSubOrders(order) {
  const source = order.subOrders ?? [];

  if (source.length) {
    return source.map((subOrder, index) => {
      const items = (subOrder.items ?? []).map((item, itemIndex) => ({
        ...mapOrderItem(order, item, itemIndex),
        subOrderId: item.subOrderId ?? subOrder.subOrderId,
        subOrderStatus: item.subOrderStatus ?? subOrder.subOrderStatus,
        _raw: item,
      }));

      const seller =
        items.find((item) => item.seller)?.seller ??
        pickSeller({}, { sellerId: subOrder.sellerId }, {});

      return {
        id: subOrder.subOrderId ?? `${order.id}-sub-${index}`,
        subOrderId: subOrder.subOrderId ?? `${order.id}-sub-${index}`,
        status: subOrder.subOrderStatus ?? items[0]?.subOrderStatus ?? order.status ?? '—',
        sellerId: subOrder.sellerId ?? seller?.id ?? null,
        seller,
        itemCount: subOrder.itemCount ?? items.length,
        items,
        amount: items.reduce((sum, item) => sum + (Number(item.finalLineTotal) || 0), 0),
      };
    });
  }

  // Fallback: group flat items by subOrderId when API has not sent subOrders[].
  const orderItems = order.items ?? order.orderItems ?? [];
  if (!orderItems.length) return [];

  const groups = new Map();
  orderItems.forEach((item, index) => {
    const mapped = {
      ...mapOrderItem(order, item, index),
      subOrderId: item.subOrderId,
      subOrderStatus: item.subOrderStatus,
      _raw: item,
    };
    const key = item.subOrderId || mapped.id;
    const existing = groups.get(key);
    if (existing) {
      existing.items.push(mapped);
    } else {
      groups.set(key, {
        id: key,
        subOrderId: key,
        status: item.subOrderStatus ?? order.status ?? '—',
        sellerId: item.sellerId ?? mapped.sellerId ?? null,
        seller: mapped.seller,
        items: [mapped],
      });
    }
  });

  return Array.from(groups.values()).map((group) => ({
    ...group,
    itemCount: group.items.length,
    amount: group.items.reduce((sum, item) => sum + (Number(item.finalLineTotal) || 0), 0),
    seller: group.seller || group.items.find((item) => item.seller)?.seller || null,
  }));
}

function mapOrderItem(order, item, index) {
  const product = item.product ?? {};
  const snapshot = item.listingSnapshot ?? {};
  const listing = item.listing ?? {};
  const image = product.coverMedia ?? snapshot.image ?? item.image ?? {};
  const seller = pickSeller(product, item, listing);

  const title =
    product.title || item.listingTitle || snapshot.title || listing.title || '';
  const sku = product.sku ?? item.listingSku ?? listing.sku ?? snapshot.sku ?? '';
  const brand =
    product.brand?.name ?? product.brandName ?? snapshot.brand?.name ?? '';
  const category =
    product.category?.name ?? product.categoryName ?? snapshot.category?.name ?? '';
  const productStatus = product.status ?? listing.status ?? '';
  const shipping = normalizeShipping(item.shipping);
  const itemId = item.id ?? item.cartItemId ?? product.id ?? item.listingId ?? `${order.id}-item-${index}`;
  const listingId = product.id ?? item.listingId ?? listing.id ?? snapshot.id;
  const appliedCoupons = couponsForItem(order, item, itemId, listingId);
  const couponDiscount =
    appliedCoupons.reduce((sum, coupon) => sum + (Number(coupon.couponDiscount) || 0), 0) ||
    Number(item.couponDiscount) ||
    0;

  return {
    id: itemId,
    listingId,
    sellerId: seller?.id ?? item.sellerId,
    sellerProfileId: seller?.sellerProfileId ?? item.sellerProfileId,
    sku,
    quantity: item.quantity ?? 0,
    title: title || '—',
    name: [brand, title, category].filter(Boolean).join(' · ') || '—',
    coverUrl: resolveMediaUrl(image) || item.coverUrl || '',
    price: item.unitPrice ?? item.price ?? product.price ?? 0,
    currency: product.currency ?? item.currency ?? order.currency ?? 'USD',
    productStatus,
    subtotal: item.subtotal ?? 0,
    itemDiscount: item.itemDiscount ?? 0,
    couponDiscount,
    appliedCoupons,
    appliedCouponCode: appliedCoupons[0]?.code ?? item.appliedCouponCode ?? null,
    shippingPrice: shipping.price || item.shippingPrice || 0,
    shippingPayer: shipping.payer || item.shippingPayer || null,
    shippingCompany: shipping.company,
    commissionPerc: item.commissionPerc ?? item.commissionPercentage ?? null,
    commissionAmount: item.commissionAmount ?? null,
    finalLineTotal: item.finalLineTotal ?? item.subtotal ?? item.unitPrice ?? product.price ?? 0,
    brand,
    category,
    description: product.description ?? snapshot.description ?? listing.description ?? '',
    listingStatus: productStatus,
    isVisible: product.isVisible ?? listing.isVisible,
    seller,
  };
}

function mapAppliedCoupons(order) {
  return (order.appliedCoupons ?? []).map((coupon) => ({
    id: coupon.id,
    code: coupon.code ?? '',
    listingId: coupon.listingId ?? null,
    orderItemId: coupon.orderItemId ?? null,
    couponDiscount: Number(coupon.couponDiscount) || 0,
  }));
}

function couponsForItem(order, item, itemId, listingId) {
  const matched = mapAppliedCoupons(order).filter(
    (coupon) =>
      (itemId && coupon.orderItemId === itemId) ||
      (listingId && coupon.listingId === listingId)
  );

  if (matched.length) {
    return matched;
  }

  if (item.appliedCouponCode || Number(item.couponDiscount)) {
    return [
      {
        id: item.appliedCouponId ?? `${itemId}-coupon`,
        code: item.appliedCouponCode ?? '',
        listingId: listingId ?? null,
        orderItemId: itemId,
        couponDiscount: Number(item.couponDiscount) || 0,
      },
    ];
  }

  return [];
}

function resolveMediaUrl(media) {
  if (!media) return '';
  if (String(media.mediaType ?? '').toLowerCase() === 'video') {
    return media.thumbnailUrl || media.imageUrl || media.url || '';
  }
  return media.imageUrl || media.url || media.thumbnailUrl || '';
}

function normalizeShipping(shipping) {
  if (!shipping || typeof shipping !== 'object') {
    return {
      payer: null,
      price: typeof shipping === 'number' ? shipping : 0,
      company: null,
    };
  }

  return {
    payer: shipping.payer ?? null,
    price: Number(shipping.price) || 0,
    company: shipping.company
      ? {
          id: shipping.company.id,
          code: shipping.company.code,
          name: shipping.company.name,
          trackingUrlTemplate: shipping.company.trackingUrlTemplate,
        }
      : null,
  };
}

function pickBuyer(order) {
  const buyer = order.buyer ?? order.customer ?? order.user ?? {};

  return {
    id: buyer.id,
    name: buyer.fullName ?? buyer.displayName ?? buyer.name ?? '—',
    email: buyer.email ?? '',
    phoneNumber: buyer.phoneNumber ?? buyer.phone ?? '',
    avatarUrl: resolveProfileImageUrl(buyer),
  };
}

function pickSeller(product, item, listing) {
  const seller = product.seller ?? item.seller ?? listing.user ?? listing.seller ?? {};
  const profile = seller.sellerProfile ?? {};
  const fullName = seller.fullName ?? seller.displayName ?? seller.name ?? '';
  const storeName = seller.storeName ?? profile.storeName ?? '';
  const email = seller.email ?? '';
  const id = seller.id ?? item.sellerId ?? '';

  if (!id && !fullName && !storeName && !email) {
    return null;
  }

  return {
    id,
    name: fullName || storeName || '—',
    fullName,
    email,
    storeName,
    sellerProfileId: seller.sellerProfileId ?? profile.id ?? item.sellerProfileId,
    avatarUrl: resolveProfileImageUrl(seller),
  };
}

function uniqueSellers(items) {
  const sellers = new Map();

  items.forEach((item) => {
    const seller = item.seller;
    if (!seller) return;

    const key = seller.id || seller.email || seller.storeName || seller.name;
    if (!key || sellers.has(key)) return;

    sellers.set(key, seller);
  });

  return [...sellers.values()];
}

function buildTimeline(order, payment) {
  const timeline = [];

  if (order.createdAt) {
    timeline.push({ title: 'Order created', time: order.createdAt });
  }

  if (payment?.confirmedAt) {
    timeline.push({ title: 'Payment confirmed', time: payment.confirmedAt });
  }

  if (order.cancelledAt) {
    timeline.push({
      title: order.cancellationReason
        ? `Cancelled — ${order.cancellationReason}`
        : 'Order cancelled',
      time: order.cancelledAt,
    });
  }

  if (order.completedAt) {
    timeline.push({ title: 'Order completed', time: order.completedAt });
  }

  return timeline;
}
