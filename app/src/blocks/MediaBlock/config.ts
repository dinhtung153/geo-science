import type { Block } from 'payload'

export const MediaBlock: Block = {
  slug: 'mediaBlock',
  interfaceName: 'MediaBlock',
  labels: {
    singular: { vi: 'Ảnh / video', en: 'Media' },
    plural: { vi: 'Ảnh / video', en: 'Media' },
  },
  fields: [
    {
      name: 'media',
      label: { vi: 'Ảnh / video', en: 'Media' },
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
  ],
}
