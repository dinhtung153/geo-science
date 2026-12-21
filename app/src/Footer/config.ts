import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { revalidateFooter } from './hooks/revalidateFooter'

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: { vi: 'Chân trang (footer)', en: 'Footer' },
  admin: {
    group: { vi: 'Cài đặt website', en: 'Website settings' },
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'columns',
      label: { vi: 'Các cột liên kết', en: 'Link columns' },
      type: 'array',
      localized: true,
      maxRows: 4,
      admin: {
        initCollapsed: true,
        description: {
          vi: 'Ví dụ: "Sản phẩm", "Dịch vụ", "Hỗ trợ". Thông tin công ty và liên hệ lấy từ "Thông tin công ty".',
          en: 'E.g. "Products", "Services", "Support". Company and contact details come from Site settings.',
        },
      },
      fields: [
        {
          name: 'title',
          label: { vi: 'Tiêu đề cột', en: 'Column title' },
          type: 'text',
          required: true,
        },
        {
          name: 'links',
          label: { vi: 'Liên kết', en: 'Links' },
          type: 'array',
          maxRows: 10,
          admin: {
            initCollapsed: true,
            components: {
              RowLabel: '@/Header/RowLabel#RowLabel',
            },
          },
          fields: [link({ appearances: false })],
        },
      ],
    },
    {
      name: 'navItems',
      label: { vi: 'Liên kết cuối trang (chính sách, điều khoản...)', en: 'Bottom bar links' },
      type: 'array',
      localized: true,
      maxRows: 6,
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/Header/RowLabel#RowLabel',
        },
      },
      fields: [link({ appearances: false })],
    },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
}
