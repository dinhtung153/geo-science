import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { revalidateHeader } from './hooks/revalidateHeader'

/** Collections that can generate a submenu automatically */
export const submenuSources = [
  { label: { vi: 'Không tự động', en: 'None' }, value: 'none' },
  { label: { vi: 'Danh mục sản phẩm', en: 'Product categories' }, value: 'product-categories' },
  { label: { vi: 'Dịch vụ', en: 'Services' }, value: 'services' },
  { label: { vi: 'Loại dự án', en: 'Project types' }, value: 'project-categories' },
  { label: { vi: 'Danh mục tin tức', en: 'Post categories' }, value: 'categories' },
]

export type SubmenuSource = 'none' | 'product-categories' | 'services' | 'project-categories' | 'categories'

export const Header: GlobalConfig = {
  slug: 'header',
  label: { vi: 'Menu chính (header)', en: 'Header' },
  admin: {
    group: { vi: 'Cài đặt website', en: 'Website settings' },
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'navItems',
      label: { vi: 'Mục menu', en: 'Menu items' },
      type: 'array',
      localized: true,
      maxRows: 10,
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/Header/RowLabel#RowLabel',
        },
      },
      fields: [
        link({ appearances: false }),
        {
          name: 'submenuSource',
          label: { vi: 'Tự tạo menu con từ', en: 'Generate submenu from' },
          type: 'select',
          defaultValue: 'none',
          options: submenuSources,
          admin: {
            description: {
              vi: 'Menu con tự cập nhật khi thêm/sửa nội dung. Có thể kết hợp với menu con nhập tay bên dưới (hiện sau).',
              en: 'The submenu updates itself when content changes. Manual items below are appended.',
            },
          },
        },
        {
          name: 'children',
          label: { vi: 'Menu con (nhập tay)', en: 'Submenu (manual)' },
          type: 'array',
          admin: {
            initCollapsed: true,
            components: {
              RowLabel: '@/Header/RowLabel#RowLabel',
            },
          },
          fields: [
            link({ appearances: false }),
            {
              name: 'subItems',
              label: { vi: 'Menu cấp 3', en: 'Third level' },
              type: 'array',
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
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateHeader],
  },
}
