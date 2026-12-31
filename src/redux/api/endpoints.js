// ----------------------------------------------------------------------

export const ENDPOINTS = {
  admin: {
    categories: {
      create: '/api/admin/categories',
      delete: (id) => `/api/admin/categories/${id}`,
      get: (id) => `/api/admin/categories/${id}`,
      list: '/api/admin/categories?filter[parentOnly]=true',
      update: (id) => `/api/admin/categories/${id}`,
      tags: {
        list: (categoryId) => `/api/admin/categories/${categoryId}/tags`,
        create: (categoryId) => `/api/admin/categories/${categoryId}/tags`,
        update: (tagId) => `/api/admin/categories/tags/${tagId}`,
      },
    },
    subcategories: {
      list: (categoryId) => `/api/admin/categories/${categoryId}/subcategories`,
      create: (categoryId) => `/api/admin/categories/${categoryId}/subcategories`,
      // The three below currently share the same row-level URL as categories
      // (subcategories live in the categories table on the backend). They are
      // duplicated here intentionally so a future API split is a one-line fix
      // without hunting through call sites.
      get: (id) => `/api/admin/categories/${id}`,
      update: (id) => `/api/admin/categories/${id}`,
      delete: (id) => `/api/admin/categories/${id}`,
      attributes: {
        list: (subcategoryId) => `/api/admin/categories/${subcategoryId}/attributes`,
        assign: (subcategoryId) => `/api/admin/categories/${subcategoryId}/attributes`,
      },
    },
    attributes: {
      create: '/api/admin/attributes',
      delete: (id) => `/api/admin/attributes/${id}`,
      get: (id) => `/api/admin/attributes/${id}`,
      list: '/api/admin/attributes',
      update: (id) => `/api/admin/attributes/${id}`,
      values: {
        list: (attributeId) => `/api/admin/attributes/${attributeId}/values`,
        create: (attributeId) => `/api/admin/attributes/${attributeId}/values`,
        update: (valueId) => `/api/admin/attributes/values/${valueId}`,
      },
    },
    brands: {
      create: '/api/admin/brands',
      delete: (id) => `/api/admin/brands/${id}`,
      list: '/api/admin/brands',
      update: (id) => `/api/admin/brands/${id}`,
    },
    fashionStyles: {
      create: '/api/admin/fashion-styles',
      delete: (id) => `/api/admin/fashion-styles/${id}`,
      list: '/api/admin/fashion-styles',
      update: (id) => `/api/admin/fashion-styles/${id}`,
    },
    users: {
      list: '/api/admin/users',
      create: '/api/admin/users',
      get: (id) => `/api/admin/users/${id}`,
      update: (id) => `/api/admin/users/${id}`,
      updateStatus: (id) => `/api/admin/users/${id}/status`,
      updatePassword: (id) => `/api/admin/users/${id}/password`,
    },
    accessControls: {
      roles: '/api/admin/access-controls/roles',
    },
    configurations: {
      sellerStatuses: '/api/admin/configurations/seller-statuses',
    },
    sellerProfiles: {
      list: '/api/admin/seller-profiles',
      stats: '/api/admin/seller-profiles/stats',
      get: (id) => `/api/admin/seller-profiles/${id}`,
      updateStatus: (id) => `/api/admin/seller-profiles/${id}/status`,
    },
    sellerProfileChangeRequests: {
      list: '/api/admin/seller-profile-change-requests',
      get: (id) => `/api/admin/seller-profile-change-requests/${id}`,
      updateStatus: (id) => `/api/admin/seller-profile-change-requests/${id}/status`,
    },
    products: {
      list: '/api/admin/products',
      stats: '/api/admin/products/stats',
      get: (id) => `/api/admin/products/${id}`,
      updateStatus: (id) => `/api/admin/products/${id}/status`,
    },
    orders: {
      list: '/api/admin/orders',
      stats: '/api/admin/orders/stats',
      get: (id) => `/api/admin/orders/${id}`,
      updateStatus: (id) => `/api/admin/orders/${id}/status`,
    },
    notifications: {
      list: '/api/admin/notifications',
      count: '/api/admin/notifications/count',
      read: (id) => `/api/admin/notifications/${id}/read`,
      readAll: '/api/admin/notifications/read-all',
      clearAll: '/api/admin/notifications',
    },
    dashboard: {
      sellerStats: '/api/admin/dashboard/seller-stats',
    },
    payouts: {
      list: '/api/admin/payouts',
      run: '/api/admin/payouts/run',
      orderItemsRun: '/api/admin/payouts/order-items/run',
      pendingFailed: '/api/admin/payouts/pending-failed',
    },
  },
  auth: {
    me: '/api/admin/auth/me',
    signIn: '/api/admin/auth/login',
    signOut: '/api/admin/auth/logout',
  },
  product: {
    list: '/api/product/list',
    details: '/api/product/details',
    search: '/api/product/search',
  },
};
