// ----------------------------------------------------------------------

const ROOTS = {
  AUTH: '/auth',
  DASHBOARD: '/dashboard',
};

// ----------------------------------------------------------------------

export const paths = {
  page403: '/error/403',
  page404: '/error/404',
  page500: '/error/500',
  // AUTH
  auth: {
    jwt: {
      signIn: `${ROOTS.AUTH}/sign-in`,
    },
  },
  // DASHBOARD
  dashboard: {
    root: ROOTS.DASHBOARD,
    permission: `${ROOTS.DASHBOARD}/permission`,
    general: {
      app: `${ROOTS.DASHBOARD}/app`,
      ecommerce: `${ROOTS.DASHBOARD}/ecommerce`,
      analytics: `${ROOTS.DASHBOARD}/analytics`,
    },
    user: {
      root: `${ROOTS.DASHBOARD}/user`,
      new: `${ROOTS.DASHBOARD}/user/new`,
      list: `${ROOTS.DASHBOARD}/user/list`,
      account: `${ROOTS.DASHBOARD}/user/account`,
      edit: (id) => `${ROOTS.DASHBOARD}/user/${id}/edit`,
    },
    buyers: {
      root: `${ROOTS.DASHBOARD}/buyers`,
      new: `${ROOTS.DASHBOARD}/buyers/new`,
      list: `${ROOTS.DASHBOARD}/buyers/list`,
      account: `${ROOTS.DASHBOARD}/buyers/account`,
      edit: (id) => `${ROOTS.DASHBOARD}/buyers/${id}/edit`,
    },
    sellers: {
      root: `${ROOTS.DASHBOARD}/sellers`,
      new: `${ROOTS.DASHBOARD}/sellers/new`,
      list: `${ROOTS.DASHBOARD}/sellers/list`,
      detail: (id) => `${ROOTS.DASHBOARD}/sellers/${id}`,
      profileChangeRequests: {
        list: `${ROOTS.DASHBOARD}/sellers/profile-change-requests/list`,
        detail: (id) => `${ROOTS.DASHBOARD}/sellers/profile-change-requests/${id}`,
      },
      account: `${ROOTS.DASHBOARD}/sellers/account`,
      edit: (id) => `${ROOTS.DASHBOARD}/sellers/${id}/edit`,
    },
    catalog: {
      root: `${ROOTS.DASHBOARD}/catalog`,
      categories: {
        root: `${ROOTS.DASHBOARD}/catalog/categories`,
        list: `${ROOTS.DASHBOARD}/catalog/categories/list`,
        detail: (id) => `${ROOTS.DASHBOARD}/catalog/categories/${id}`,
      },
      attributes: {
        root: `${ROOTS.DASHBOARD}/catalog/attributes`,
        list: `${ROOTS.DASHBOARD}/catalog/attributes/list`,
        detail: (id) => `${ROOTS.DASHBOARD}/catalog/attributes/${id}`,
      },
      brands: {
        root: `${ROOTS.DASHBOARD}/catalog/brands`,
        list: `${ROOTS.DASHBOARD}/catalog/brands/list`,
      },
      fashionStyles: {
        root: `${ROOTS.DASHBOARD}/catalog/fashion-styles`,
        list: `${ROOTS.DASHBOARD}/catalog/fashion-styles/list`,
      },
    },
    product: {
      root: `${ROOTS.DASHBOARD}/product`,
      new: `${ROOTS.DASHBOARD}/product/new`,
      details: (id) => `${ROOTS.DASHBOARD}/product/${id}`,
      edit: (id) => `${ROOTS.DASHBOARD}/product/${id}/edit`,
    },
    order: {
      root: `${ROOTS.DASHBOARD}/order`,
      details: (id) => `${ROOTS.DASHBOARD}/order/${id}`,
    },
    payout: {
      root: `${ROOTS.DASHBOARD}/payout`,
      sellers: `${ROOTS.DASHBOARD}/payout/sellers`,
    },
  },
};
