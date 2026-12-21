import type { Block } from 'payload'

import { limitField, sectionFields } from '../sectionFields'

export const ProductTabs: Block = {
  slug: 'productTabs',
  interfaceName: 'ProductTabsBlock',
  labels: {
    singular: { vi: 'Sản phẩm theo tab', en: 'Product tabs' },
    plural: { vi: 'Sản phẩm theo tab', en: 'Product tabs' },
  },
  fields: [
    ...sectionFields({ title: 'Sản phẩm', seeAll: 'Xem tất cả sản phẩm' }),
    {
      name: 'categories',
      label: { vi: 'Danh mục làm tab', en: 'Categories as tabs' },
      type: 'relationship',
      relationTo: 'product-categories',
      hasMany: true,
      admin: {
        description: {
          vi: 'Để trống sẽ dùng các danh mục có đánh dấu "Hiển thị thành tab ở trang chủ". Mỗi tab gồm cả sản phẩm của danh mục con.',
          en: 'Leave empty to use categories marked "Show as a tab on the home page". Tabs include sub-category products.',
        },
      },
    },
    {
      name: 'featuredFirst',
      label: { vi: 'Ưu tiên sản phẩm nổi bật', en: 'Featured products first' },
      type: 'checkbox',
      defaultValue: true,
    },
    limitField(8, 16, { vi: 'Số sản phẩm mỗi tab', en: 'Products per tab' }),
  ],
}
