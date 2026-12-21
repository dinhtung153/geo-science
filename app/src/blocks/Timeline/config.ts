import type { Block } from 'payload'

import { sectionFields } from '../sectionFields'

export const Timeline: Block = {
  slug: 'timeline',
  interfaceName: 'TimelineBlock',
  labels: {
    singular: { vi: 'Mốc lịch sử', en: 'Timeline' },
    plural: { vi: 'Mốc lịch sử', en: 'Timelines' },
  },
  fields: [
    ...sectionFields({ title: 'Quá trình phát triển' }),
    {
      name: 'items',
      label: { vi: 'Các mốc', en: 'Milestones' },
      type: 'array',
      minRows: 1,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'year', label: { vi: 'Năm', en: 'Year' }, type: 'text', required: true, admin: { width: '25%' } },
            { name: 'title', label: { vi: 'Tiêu đề', en: 'Title' }, type: 'text', required: true, admin: { width: '75%' } },
          ],
        },
        { name: 'text', label: { vi: 'Mô tả', en: 'Description' }, type: 'textarea' },
      ],
    },
  ],
}
