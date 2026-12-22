import type { Block } from 'payload'

import { sectionFields } from '../sectionFields'

/** A grid of solution / value cards: optional image, title, short text and a link */
export const Solutions: Block = {
  slug: 'solutions',
  interfaceName: 'SolutionsBlock',
  labels: {
    singular: { vi: 'Lưới giải pháp', en: 'Solutions grid' },
    plural: { vi: 'Lưới giải pháp', en: 'Solutions grids' },
  },
  fields: [
    {
      name: 'eyebrow',
      label: { vi: 'Nhãn nhỏ phía trên tiêu đề', en: 'Eyebrow' },
      type: 'text',
      localized: true,
    },
    ...sectionFields({ title: 'Giải pháp quan trắc' }),
    {
      name: 'style',
      label: { vi: 'Kiểu hiển thị', en: 'Style' },
      type: 'select',
      defaultValue: 'image',
      options: [
        { label: { vi: 'Thẻ có ảnh', en: 'Image cards' }, value: 'image' },
        { label: { vi: 'Thẻ chữ đánh số', en: 'Numbered text cards' }, value: 'numbered' },
      ],
    },
    {
      name: 'items',
      label: { vi: 'Các mục', en: 'Items' },
      type: 'array',
      minRows: 1,
      maxRows: 12,
      admin: { initCollapsed: true },
      fields: [
        { name: 'title', label: { vi: 'Tiêu đề', en: 'Title' }, type: 'text', required: true, localized: true },
        { name: 'text', label: { vi: 'Mô tả ngắn', en: 'Short text' }, type: 'textarea', localized: true },
        { name: 'image', label: { vi: 'Ảnh', en: 'Image' }, type: 'upload', relationTo: 'media' },
        {
          name: 'url',
          label: { vi: 'Link (vd. /products/category/...)', en: 'Link (e.g. /products/category/...)' },
          type: 'text',
        },
      ],
    },
  ],
}
