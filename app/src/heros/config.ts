import type { Field } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { linkGroup } from '@/fields/linkGroup'

export const hero: Field = {
  name: 'hero',
  type: 'group',
  localized: true,
  fields: [
    {
      name: 'type',
      type: 'select',
      defaultValue: 'lowImpact',
      label: { vi: 'Kiểu banner', en: 'Type' },
      options: [
        {
          label: { vi: 'Không có', en: 'None' },
          value: 'none',
        },
        {
          label: { vi: 'Trang chủ (ảnh lớn + số liệu)', en: 'Home (large image + key figures)' },
          value: 'home',
        },
        {
          label: 'High Impact',
          value: 'highImpact',
        },
        {
          label: 'Medium Impact',
          value: 'mediumImpact',
        },
        {
          label: 'Low Impact',
          value: 'lowImpact',
        },
      ],
      required: true,
    },
    {
      name: 'richText',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
            FixedToolbarFeature(),
            InlineToolbarFeature(),
          ]
        },
      }),
      label: false,
    },
    linkGroup({
      overrides: {
        maxRows: 2,
      },
    }),
    {
      name: 'media',
      type: 'upload',
      admin: {
        condition: (_, { type } = {}) => ['home', 'highImpact', 'mediumImpact'].includes(type),
      },
      relationTo: 'media',
      required: true,
    },
    {
      name: 'showStats',
      label: {
        vi: 'Hiện dải số liệu nổi bật (lấy từ Thông tin công ty)',
        en: 'Show key figures (from Site settings)',
      },
      type: 'checkbox',
      defaultValue: true,
      admin: {
        condition: (_, { type } = {}) => type === 'home',
      },
    },
  ],
  label: false,
}
