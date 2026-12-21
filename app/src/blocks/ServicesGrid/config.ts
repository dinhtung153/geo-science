import type { Block } from 'payload'

import { limitField, sectionFields } from '../sectionFields'

export const ServicesGrid: Block = {
  slug: 'servicesGrid',
  interfaceName: 'ServicesGridBlock',
  labels: {
    singular: { vi: 'Lưới dịch vụ', en: 'Services grid' },
    plural: { vi: 'Lưới dịch vụ', en: 'Services grids' },
  },
  fields: [
    ...sectionFields({ title: 'Lĩnh vực hoạt động', seeAll: 'Tất cả dịch vụ' }),
    {
      name: 'services',
      label: { vi: 'Chọn dịch vụ', en: 'Services' },
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      admin: {
        description: {
          vi: 'Để trống sẽ tự lấy các dịch vụ có đánh dấu "Hiện ở trang chủ", theo thứ tự đã sắp',
          en: 'Leave empty to use services marked "Show on the home page", in their set order',
        },
      },
    },
    limitField(6, 12),
  ],
}
