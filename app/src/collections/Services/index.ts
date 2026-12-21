import type { CollectionConfig } from 'payload'
import { slug } from '@/fields/slug'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { contentEditor } from '../../fields/contentEditor'
import { seoTab } from '../../fields/seo'
import { createRevalidateHooks } from '../../hooks/revalidateContent'
import { populatePublishedAt } from '../../hooks/populatePublishedAt'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import type { Service } from '../../payload-types'

const { afterChange, afterDelete } = createRevalidateHooks<Service>('/services')

/** Services / fields of activity. Drag rows in the list view to set the display order. */
export const Services: CollectionConfig<'services'> = {
  slug: 'services',
  labels: {
    singular: { vi: 'Dịch vụ', en: 'Service' },
    plural: { vi: 'Dịch vụ', en: 'Services' },
  },
  orderable: true,
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  defaultPopulate: {
    title: true,
    slug: true,
    image: true,
    excerpt: true,
  },
  admin: {
    group: { vi: 'Nội dung', en: 'Content' },
    useAsTitle: 'title',
    defaultColumns: ['title', 'showOnHome', '_status', 'updatedAt'],
    livePreview: {
      url: ({ data, req }) => generatePreviewPath({ slug: data?.slug, collection: 'services', req }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({ slug: data?.slug as string, collection: 'services', req }),
  },
  fields: [
    {
      name: 'title',
      label: { vi: 'Tên dịch vụ', en: 'Title' },
      type: 'text',
      localized: true,
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: { vi: 'Nội dung', en: 'Content' },
          fields: [
            {
              name: 'image',
              label: { vi: 'Ảnh đại diện', en: 'Image' },
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'excerpt',
              label: { vi: 'Mô tả ngắn', en: 'Short description' },
              type: 'textarea',
              localized: true,
            },
            {
              name: 'content',
              label: { vi: 'Nội dung chi tiết', en: 'Content' },
              type: 'richText',
              editor: contentEditor,
              localized: true,
            },
          ],
        },
        {
          label: { vi: 'Liên kết', en: 'Relations' },
          fields: [
            {
              name: 'relatedProducts',
              label: { vi: 'Sản phẩm dùng cho dịch vụ', en: 'Related products' },
              type: 'relationship',
              relationTo: 'products',
              hasMany: true,
            },
            {
              name: 'relatedProjects',
              label: { vi: 'Dự án tiêu biểu', en: 'Reference projects' },
              type: 'relationship',
              relationTo: 'projects',
              hasMany: true,
            },
          ],
        },
        seoTab,
      ],
    },
    {
      name: 'showOnHome',
      label: { vi: 'Hiện ở "Lĩnh vực hoạt động" trang chủ', en: 'Show on the home page' },
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      label: { vi: 'Ngày đăng', en: 'Published at' },
      type: 'date',
      admin: { position: 'sidebar' },
    },
    slug(),
  ],
  hooks: {
    afterChange: [afterChange],
    afterDelete: [afterDelete],
    beforeChange: [populatePublishedAt],
  },
  versions: {
    drafts: {
      autosave: { interval: 100 },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
}
