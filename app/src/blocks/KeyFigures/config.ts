import type { Block } from 'payload'

import { sectionFields } from '../sectionFields'

export const KeyFigures: Block = {
  slug: 'keyFigures',
  interfaceName: 'KeyFiguresBlock',
  labels: {
    singular: { vi: 'Số liệu nổi bật', en: 'Key figures' },
    plural: { vi: 'Số liệu nổi bật', en: 'Key figures' },
  },
  fields: [
    ...sectionFields({ title: '' }),
    {
      name: 'note',
      type: 'ui',
      admin: {
        components: { Field: '@/blocks/KeyFigures/AdminNote#AdminNote' },
      },
    },
  ],
}
