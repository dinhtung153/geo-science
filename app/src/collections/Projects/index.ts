import type { CollectionConfig } from 'payload'
import { slug } from '@/fields/slug'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { contentEditor } from '../../fields/contentEditor'
import { seoTab } from '../../fields/seo'
import { createRevalidateHooks } from '../../hooks/revalidateContent'
import { populatePublishedAt } from '../../hooks/populatePublishedAt'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import type { Project } from '../../payload-types'

const { afterChange, afterDelete } = createRevalidateHooks<Project>('/projects')

export const Projects: CollectionConfig<'projects'> = {
  slug: 'projects',
  labels: {
    singular: { vi: 'Dự án', en: 'Project' },
    plural: { vi: 'Dự án', en: 'Projects' },
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  defaultPopulate: {
    title: true,
    slug: true,
    coverImage: true,
    excerpt: true,
    category: true,
    location: true,
    year: true,
  },
  admin: {
    group: { vi: 'Dự án', en: 'Projects' },
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'year', 'featured', '_status', 'updatedAt'],
    livePreview: {
      url: ({ data, req }) => generatePreviewPath({ slug: data?.slug, collection: 'projects', req }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({ slug: data?.slug as string, collection: 'projects', req }),
  },
  fields: [
    {
      name: 'title',
      label: { vi: 'Tên dự án', en: 'Project name' },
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
              name: 'coverImage',
              label: { vi: 'Ảnh đại diện', en: 'Cover image' },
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
            {
              name: 'gallery',
              label: { vi: 'Thư viện ảnh', en: 'Gallery' },
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
            },
          ],
        },
        {
          label: { vi: 'Thông tin dự án', en: 'Project details' },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'client',
                  label: { vi: 'Chủ đầu tư / Khách hàng', en: 'Client' },
                  type: 'text',
                  localized: true,
                  admin: { width: '50%' },
                },
                {
                  name: 'location',
                  label: { vi: 'Địa điểm', en: 'Location' },
                  type: 'text',
                  localized: true,
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'year',
                  label: { vi: 'Năm thực hiện', en: 'Year' },
                  type: 'number',
                  min: 1990,
                  max: 2100,
                  admin: { width: '50%' },
                },
                {
                  name: 'scope',
                  label: { vi: 'Phạm vi công việc', en: 'Scope of work' },
                  type: 'text',
                  localized: true,
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'services',
              label: { vi: 'Dịch vụ đã cung cấp', en: 'Services provided' },
              type: 'relationship',
              relationTo: 'services',
              hasMany: true,
            },
            {
              name: 'products',
              label: { vi: 'Thiết bị đã sử dụng', en: 'Equipment used' },
              type: 'relationship',
              relationTo: 'products',
              hasMany: true,
            },
          ],
        },
        seoTab,
      ],
    },
    {
      name: 'category',
      label: { vi: 'Loại dự án', en: 'Project type' },
      type: 'relationship',
      relationTo: 'project-categories',
      admin: { position: 'sidebar' },
    },
    {
      name: 'featured',
      label: { vi: 'Dự án nổi bật (hiện ở trang chủ)', en: 'Featured (home page)' },
      type: 'checkbox',
      defaultValue: false,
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
