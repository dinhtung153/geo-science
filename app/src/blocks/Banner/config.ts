import type { Block } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

export const Banner: Block = {
  slug: 'banner',
  fields: [
    {
      name: 'style',
      label: { vi: 'Kiểu', en: 'Style' },
      type: 'select',
      defaultValue: 'info',
      options: [
        { label: { vi: 'Thông tin', en: 'Info' }, value: 'info' },
        { label: { vi: 'Cảnh báo', en: 'Warning' }, value: 'warning' },
        { label: { vi: 'Lỗi', en: 'Error' }, value: 'error' },
        { label: { vi: 'Thành công', en: 'Success' }, value: 'success' },
      ],
      required: true,
    },
    {
      name: 'content',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
      label: false,
      required: true,
    },
  ],
  interfaceName: 'BannerBlock',
  labels: {
    singular: { vi: 'Hộp thông báo', en: 'Banner' },
    plural: { vi: 'Hộp thông báo', en: 'Banner' },
  },
}
