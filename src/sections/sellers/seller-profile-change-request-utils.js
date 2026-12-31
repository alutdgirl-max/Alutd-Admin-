const SENSITIVE_FIELDS = [
  { key: 'storeName', label: 'Store name' },
  { key: 'storeEmail', label: 'Store email' },
  { key: 'licenseNumber', label: 'License number' },
];

// ----------------------------------------------------------------------

export function getChangeRequestFieldChanges(request) {
  if (!request) {
    return [];
  }

  const requestedValues = request.requestedChanges ?? {};
  const currentValues = request.currentSnapshot ?? request.currentValues ?? {};

  return SENSITIVE_FIELDS.flatMap(({ key, label }) => {
    if (!(key in requestedValues)) {
      return [];
    }

    const requestedValue = requestedValues[key];

    if (requestedValue == null || requestedValue === '') {
      return [];
    }

    const currentValue = currentValues[key] ?? request.sellerProfile?.[key] ?? null;

    return [
      {
        field: key,
        label,
        currentValue: formatFieldValue(currentValue),
        requestedValue: formatFieldValue(requestedValue),
      },
    ];
  });
}

export function getChangeRequestSummary(request) {
  const changes = getChangeRequestFieldChanges(request);

  if (!changes.length) {
    return '—';
  }

  return changes.map((change) => change.label).join(', ');
}

export function mapChangeRequestRow(request) {
  const sellerInfo = getChangeRequestSellerInfo(request);

  return {
    id: request.id,
    sellerProfileId: request.sellerProfileId ?? sellerInfo.sellerProfileId,
    sellerName: sellerInfo.sellerName,
    sellerEmail: sellerInfo.sellerEmail,
    avatarUrl: sellerInfo.avatarUrl,
    changesSummary: getChangeRequestSummary(request),
    fieldChanges: getChangeRequestFieldChanges(request),
    status: request.status ?? 'pending',
    submittedAt: request.createdAt ?? request.submittedAt ?? null,
    reviewedAt: request.reviewedAt ?? null,
    reviewNotes: request.reviewNotes ?? '',
    rejectionReason: request.rejectionReason ?? '',
    raw: request,
  };
}

export function getChangeRequestSellerInfo(request) {
  const sellerProfile = request?.sellerProfile ?? {};
  const user = sellerProfile.user ?? {};
  const profileImage =
    sellerProfile.profileImageUrl ??
    sellerProfile.images?.find((image) => image.type === 'profileImageUrl')?.imageUrl ??
    '';

  return {
    sellerProfileId: request?.sellerProfileId ?? sellerProfile.id ?? null,
    sellerName:
      user.fullName ??
      sellerProfile.displayName ??
      sellerProfile.storeName ??
      request?.currentSnapshot?.storeName ??
      '—',
    sellerEmail:
      user.email ??
      sellerProfile.storeEmail ??
      sellerProfile.contactEmail ??
      sellerProfile.email ??
      '',
    avatarUrl: profileImage,
  };
}

export function getChangeRequestStatusLabel(status) {
  switch (status) {
    case 'pending':
      return 'Pending approval';
    case 'approved':
      return 'Approved';
    case 'rejected':
      return 'Rejected';
    case 'cancelled':
      return 'Cancelled';
    default:
      return status ?? '—';
  }
}

export function getChangeRequestStatusColor(status) {
  if (status === 'approved') {
    return 'success';
  }

  if (status === 'rejected') {
    return 'error';
  }

  if (status === 'pending') {
    return 'warning';
  }

  return 'default';
}

function formatFieldValue(value) {
  if (value == null || value === '') {
    return '—';
  }

  return String(value);
}
