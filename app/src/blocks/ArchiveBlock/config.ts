import type { Block } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

export const Archive: Block = {
  slug: 'archive',
  interfaceName: 'ArchiveBlock',
  fields: [
    {
      name: 'introContent',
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
      label: { vi: 'Nội dung giới thiệu', en: 'Intro Content' },
    },
    {
      name: 'populateBy',
      type: 'select',
      defaultValue: 'collection',
      options: [
        {
          label: { vi: 'Lấy theo bộ sưu tập', en: 'Collection' },
          value: 'collection',
        },
        {
          label: { vi: 'Chọn từng bài', en: 'Individual Selection' },
          value: 'selection',
        },
      ],
    },
    {
      name: 'relationTo',
      type: 'select',
      admin: {
        condition: (_, siblingData) => siblingData.populateBy === 'collection',
      },
      defaultValue: 'posts',
      label: { vi: 'Bộ sưu tập hiển thị', en: 'Collections To Show' },
      options: [
        {
          label: { vi: 'Tin tức', en: 'Posts' },
          value: 'posts',
        },
      ],
    },
    {
      name: 'categories',
      type: 'relationship',
      admin: {
        condition: (_, siblingData) => siblingData.populateBy === 'collection',
      },
      hasMany: true,
      label: { vi: 'Danh mục hiển thị', en: 'Categories To Show' },
      relationTo: 'categories',
    },
    {
      name: 'limit',
      type: 'number',
      admin: {
        condition: (_, siblingData) => siblingData.populateBy === 'collection',
        step: 1,
      },
      defaultValue: 10,
      label: { vi: 'Số lượng', en: 'Limit' },
    },
    {
      name: 'selectedDocs',
      type: 'relationship',
      admin: {
        condition: (_, siblingData) => siblingData.populateBy === 'selection',
      },
      hasMany: true,
      label: { vi: 'Chọn bài', en: 'Selection' },
      relationTo: ['posts'],
    },
  ],
  labels: {
    plural: { vi: 'Danh sách bài viết', en: 'Archives' },
    singular: { vi: 'Danh sách bài viết', en: 'Archive' },
  },
}
