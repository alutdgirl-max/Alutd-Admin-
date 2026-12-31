export function mapOrderRow(order) {
  const buyer = order.buyer ?? order.customer ?? order.user ?? {};
  const calculationItems = order.calculation?.items ?? [];
  const orderItems = order.items ?? order.orderItems ?? [];

  const items = (calculationItems.length ? calculationItems : orderItems).map((item, index) => {
    const snapshot = item.listingSnapshot ?? {};
    const listing = item.listing ?? {};
    const image = snapshot.image ?? item.image ?? {};

    const title =
      item.listingTitle ||
      snapshot.title ||
      listing.title ||
      snapshot.category?.name ||
      snapshot.brand?.name ||
      'Untitled listing';

    const sku = item.listingSku ?? listing.sku ?? snapshot.sku ?? '';

    return {
      id: item.id ?? item.cartItemId ?? item.listingId ?? `${order.id}-item-${index}`,
      listingId: item.listingId ?? listing.id ?? snapshot.id,
      sellerId: item.sellerId,
      sellerProfileId: item.sellerProfileId,
      sku,
      quantity: item.quantity ?? 0,
      name: title,
      coverUrl: image.imageUrl ?? image.url ?? item.coverUrl ?? '',
      price: item.unitPrice ?? item.price ?? 0,
      subtotal: item.subtotal ?? 0,
      itemDiscount: item.itemDiscount ?? 0,
      couponDiscount: item.couponDiscount ?? 0,
      finalLineTotal: item.finalLineTotal ?? item.subtotal ?? item.unitPrice ?? 0,
      brand: snapshot.brand?.name ?? '',
      category: snapshot.category?.name ?? '',
      description: snapshot.description ?? '',
      listingStatus: listing.status,
      isVisible: listing.isVisible,
    };
  });

  const totalQuantity =
    order.itemCount ??
    order.totalQuantity ??
    items.reduce((sum, item) => sum + (item.quantity || 0), 0);

  const payment = order.payment ?? {};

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
    shipping: order.shippingAmount ?? order.shipping ?? 0,
    discount: order.totalDiscount ?? order.discount ?? 0,
    couponDiscount: order.couponDiscount ?? 0,
    subtotal: order.subtotal ?? order.payableAmount ?? order.finalTotal ?? 0,
    payableAmount: order.payableAmount ?? order.finalTotal ?? 0,
    totalAmount: order.finalTotal ?? order.payableAmount ?? order.totalAmount ?? 0,
    appliedCouponId: order.appliedCouponId,
    appliedCouponCode: order.appliedCouponCode,
    totalQuantity,
    items,
    customer: {
      id: buyer.id,
      name: buyer.fullName ?? buyer.displayName ?? buyer.name ?? '—',
      email: buyer.email ?? '',
      phoneNumber: buyer.phoneNumber ?? buyer.phone ?? '',
      avatarUrl: buyer.avatarUrl ?? buyer.profileImageUrl ?? '',
    },
    payment: {
      provider: payment.provider,
      reference: payment.reference,
      intentId: payment.intentId,
      providerStatus: payment.providerStatus,
      confirmedAt: payment.confirmedAt,
      failureReason: payment.failureReason,
      refundReference: payment.refundReference,
      // keep legacy keys for older UI bits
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
