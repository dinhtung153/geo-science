import type { Block, Field } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { link } from '@/fields/link'

const columnFields: Field[] = [
  {
    name: 'size',
    label: { vi: 'Độ rộng cột', en: 'Column width' },
    type: 'select',
    defaultValue: 'oneThird',
    options: [
      {
        label: { vi: 'Một phần ba', en: 'One Third' },
        value: 'oneThird',
      },
      {
        label: { vi: 'Một nửa', en: 'Half' },
        value: 'half',
      },
      {
        label: { vi: 'Hai phần ba', en: 'Two Thirds' },
        value: 'twoThirds',
      },
      {
        label: { vi: 'Toàn chiều ngang', en: 'Full' },
        value: 'full',
      },
    ],
  },
  {
    name: 'richText',
    type: 'richText',
    editor: lexicalEditor({
      features: ({ rootFeatures }) => {
        return [
          ...rootFeatures,
          HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
          FixedToolbarFeature(),
          InlineToolbarFeature(),
        ]
      },
    }),
    label: false,
  },
  {
    name: 'enableLink',
    label: { vi: 'Thêm liên kết', en: 'Enable link' },
    type: 'checkbox',
  },
  link({
    overrides: {
      admin: {
        condition: (_data, siblingData) => {
          return Boolean(siblingData?.enableLink)
        },
      },
    },
  }),
]

export const Content: Block = {
  slug: 'content',
  interfaceName: 'ContentBlock',
  labels: {
    singular: { vi: 'Nội dung (cột)', en: 'Content' },
    plural: { vi: 'Nội dung (cột)', en: 'Content' },
  },
  fields: [
    {
      name: 'columns',
      label: { vi: 'Các cột', en: 'Columns' },
      type: 'array',
      admin: {
        initCollapsed: true,
      },
      fields: columnFields,
    },
  ],
}
