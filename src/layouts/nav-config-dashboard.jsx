import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';

import { SvgColor } from 'src/components/svg-color';

// ----------------------------------------------------------------------

const icon = (name) => <SvgColor src={`${CONFIG.assetsDir}/assets/icons/navbar/${name}.svg`} />;

const ICONS = {
  user: icon('ic-user'),
  order: icon('ic-order'),
  folder: icon('ic-folder'),
  product: icon('ic-product'),
  ecommerce: icon('ic-ecommerce'),
  analytics: icon('ic-analytics'),
  dashboard: icon('ic-dashboard'),
};

// ----------------------------------------------------------------------

/**
 * Input nav data is an array of navigation section items used to define the structure and content of a navigation bar.
 * Each section contains a subheader and an array of items, which can include nested children items.
 *
 * Each item can have the following properties:
 * - `title`: The title of the navigation item.
 * - `path`: The URL path the item links to.
 * - `icon`: An optional icon component to display alongside the title.
 * - `info`: Optional additional information to display, such as a label.
 * - `allowedRoles`: An optional array of roles that are allowed to see the item.
 * - `caption`: An optional caption to display below the title.
 * - `children`: An optional array of nested navigation items.
 * - `disabled`: An optional boolean to disable the item.
 * - `deepMatch`: An optional boolean to indicate if the item should match subpaths.
 */
export const navData = [
  /**
   * Overview
   */
  {
    subheader: 'Overview',
    items: [
      { title: 'App', path: paths.dashboard.root, icon: ICONS.dashboard },
      { title: 'Ecommerce', path: paths.dashboard.general.ecommerce, icon: ICONS.ecommerce },
      { title: 'Analytics', path: paths.dashboard.general.analytics, icon: ICONS.analytics },
    ],
  },
  /**
   * Management
   */
  {
    subheader: 'Management',
    items: [
      {
        title: 'User',
        path: paths.dashboard.user.root,
        icon: ICONS.user,
        children: [
          { title: 'List', path: paths.dashboard.user.list },
          { title: 'Account', path: paths.dashboard.user.account, deepMatch: true },
        ],
      },
      {
        title: 'Buyers',
        path: paths.dashboard.buyers.root,
        icon: ICONS.user,
        children: [
          { title: 'List', path: paths.dashboard.buyers.list },
          { title: 'Account', path: paths.dashboard.buyers.account, deepMatch: true },
        ],
      },
      {
        title: 'Sellers',
        path: paths.dashboard.sellers.root,
        icon: ICONS.user,
        children: [
          { title: 'List', path: paths.dashboard.sellers.list },
          {
            title: 'Profile change requests',
            path: paths.dashboard.sellers.profileChangeRequests.list,
          },
          { title: 'Account', path: paths.dashboard.sellers.account, deepMatch: true },
        ],
      },
      {
        title: 'Catalog',
        path: paths.dashboard.catalog.root,
        icon: ICONS.folder,
        children: [
          { title: 'Categories', path: paths.dashboard.catalog.categories.list, deepMatch: true },
          { title: 'Attributes', path: paths.dashboard.catalog.attributes.list, deepMatch: true },
          { title: 'Brands', path: paths.dashboard.catalog.brands.list },
          { title: 'Fashion Styles', path: paths.dashboard.catalog.fashionStyles.list },
        ],
      },
      {
        title: 'Product',
        path: paths.dashboard.product.root,
        icon: ICONS.product,
      },
      {
        title: 'Order',
        path: paths.dashboard.order.root,
        icon: ICONS.order,
      },
    ],
  },
];
