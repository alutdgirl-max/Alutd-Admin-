import { _mock } from 'src/_mock';

// ----------------------------------------------------------------------
// Single source of truth for seller verification mock data used by both
// the list view and the details view. When the backend is ready, swap
// these helpers for RTK Query hooks and the rest of the UI stays put.
// ----------------------------------------------------------------------

export const SELLER_TYPE_OPTIONS = [
  { value: 'private_seller', label: 'Private Seller' },
  { value: 'influencer', label: 'Influencer' },
  { value: 'consignment_store', label: 'Consignment Store' },
  { value: 'retailer_boutique', label: 'Retailer & Boutique' },
];

export const SELLER_TYPE_LABELS = SELLER_TYPE_OPTIONS.reduce((acc, option) => {
  acc[option.value] = option.label;
  return acc;
}, {});

export const SELLER_VERIFICATION_STATUS_OPTIONS = [
  { value: 'verified', label: 'Verified', color: 'success' },
  { value: 'in_progress', label: 'In progress', color: 'warning' },
  { value: 'rejected', label: 'Rejected', color: 'error' },
];

export const RISK_SCORE_OPTIONS = [
  { value: 'low', label: 'Low', color: 'success' },
  { value: 'medium', label: 'Medium', color: 'warning' },
  { value: 'high', label: 'High', color: 'error' },
];

const SELLER_TYPE_VALUES = SELLER_TYPE_OPTIONS.map((option) => option.value);
const STATUS_VALUES = SELLER_VERIFICATION_STATUS_OPTIONS.map((option) => option.value);
const RISK_VALUES = RISK_SCORE_OPTIONS.map((option) => option.value);

// ----------------------------------------------------------------------

export const CHECKLIST_BY_TYPE = {
  private_seller: [
    { id: 'identity_matches', label: 'Identity Matches' },
    { id: 'address_verified', label: 'Address Verified' },
    { id: 'license_valid', label: 'License Valid' },
    { id: 'not_duplicate_user', label: 'Not Duplicate User' },
    { id: 'social_links_active', label: 'Social Links Active' },
  ],
  influencer: [
    { id: 'account_exists', label: 'Account Exists' },
    { id: 'audience_authentic', label: 'Audience Authentic' },
    { id: 'luxury_content_creator', label: 'Luxury Content Creator' },
    { id: 'minimum_followers_reached', label: 'Minimum Followers Reached' },
    { id: 'no_fake_engagement', label: 'No Fake Engagement' },
  ],
  retailer_boutique: [
    { id: 'business_registered', label: 'Business Registered' },
    { id: 'physical_store_exists', label: 'Physical Store Exists' },
    { id: 'address_verified', label: 'Address Verified' },
    { id: 'license_valid', label: 'License Valid' },
    { id: 'luxury_category_match', label: 'Luxury Category Match' },
    { id: 'social_presence_verified', label: 'Social Presence Verified' },
  ],
  consignment_store: [
    { id: 'business_license_verified', label: 'Business License Verified' },
    { id: 'luxury_resale_experience', label: 'Luxury Resale Experience' },
    { id: 'authentication_capability', label: 'Authentication Capability' },
    { id: 'social_proof_verified', label: 'Social Proof Verified' },
    { id: 'address_verified', label: 'Address Verified' },
  ],
};

// ----------------------------------------------------------------------
// Generated list (same shape used by both the list view and lookup-by-id)
// ----------------------------------------------------------------------

export const _sellerVerificationList = Array.from({ length: 22 }, (_, index) => ({
  id: _mock.id(index),
  name: _mock.fullName(index),
  email: _mock.email(index),
  avatarUrl: _mock.image.avatar(index),
  sellerType: SELLER_TYPE_VALUES[index % SELLER_TYPE_VALUES.length],
  applicationDate: _mock.time(index),
  country: _mock.countryNames(index),
  status: STATUS_VALUES[index % STATUS_VALUES.length],
}));

// ----------------------------------------------------------------------

function buildPersonalInfo(base, index) {
  return {
    fullName: base.name,
    email: base.email,
    phoneNumber: _mock.phoneNumber(index),
    address: _mock.fullAddress(index),
    bio: _mock.sentence(index),
  };
}

function buildSocialProfiles(index) {
  return {
    instagram: `https://instagram.com/user${index}`,
    tiktok: `https://tiktok.com/@user${index}`,
    youtube: `https://youtube.com/@user${index}`,
    pinterest: `https://pinterest.com/user${index}`,
    snapchat: `https://snapchat.com/add/user${index}`,
  };
}

function buildDocuments(base, index) {
  return {
    profilePhoto: base.avatarUrl,
    license: _mock.image.cover((index + 1) % 24),
    govIdFront: _mock.image.cover((index + 2) % 24),
    govIdBack: _mock.image.cover((index + 3) % 24),
    businessRegistration: _mock.image.cover((index + 4) % 24),
    additional: [_mock.image.cover((index + 5) % 24), _mock.image.cover((index + 6) % 24)],
  };
}

// ----------------------------------------------------------------------

export function getSellerVerificationDetail(id) {
  const index = _sellerVerificationList.findIndex((item) => item.id === id);

  if (index === -1) return null;

  const base = _sellerVerificationList[index];
  const personalInfo = buildPersonalInfo(base, index);
  const socialProfiles = buildSocialProfiles(index);
  const documents = buildDocuments(base, index);
  const risk = RISK_VALUES[index % RISK_VALUES.length];

  const common = {
    ...base,
    personalInfo,
    socialProfiles,
    documents,
    riskScore: risk,
    reasonForJoining: _mock.description(index),
  };

  switch (base.sellerType) {
    case 'private_seller':
      return {
        ...common,
        licenseNumber: `LIC-${1000 + index}`,
      };

    case 'influencer':
      return {
        ...common,
        metrics: {
          followersCount: _mock.number.nativeL(index),
          engagementRate: `${(2 + (index % 7) * 0.5).toFixed(2)}%`,
          contentQuality: ['Excellent', 'Good', 'Average'][index % 3],
          luxuryFashionRelevance: ['High', 'Medium', 'Low'][index % 3],
          audienceLocation: _mock.countryNames((index + 1) % 24),
        },
      };

    case 'retailer_boutique':
      return {
        ...common,
        store: {
          name: _mock.companyNames(index),
          email: _mock.email(index),
          address: _mock.fullAddress(index),
          photoUrl: _mock.image.company(index),
          businessLicense: `BL-${2000 + index}`,
        },
      };

    case 'consignment_store':
      return {
        ...common,
        store: {
          name: _mock.companyNames(index),
          email: _mock.email(index),
          address: _mock.fullAddress(index),
          photoUrl: _mock.image.company(index),
          licenseNumber: `LIC-${3000 + index}`,
        },
        additionalMetrics: {
          yearsInBusiness: 1 + (index % 20),
          luxuryBrandsAccepted: ['Gucci', 'Prada', 'Chanel', 'Louis Vuitton', 'Hermès'].slice(
            0,
            2 + (index % 4)
          ),
          authenticationProcess: ['In-house experts', 'Third-party authenticators', 'Hybrid'][
            index % 3
          ],
          website: `https://${_mock.companyNames(index).toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
          storeCapacity: `${100 + index * 25} items`,
        },
      };

    default:
      return common;
  }
}
