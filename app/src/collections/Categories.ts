import type { CollectionConfig } from 'payload'
import { createBreadcrumbsField, createParentField } from '@payloadcms/plugin-nested-docs'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import {
  revalidateNavigationAfterChange,
  revalidateNavigationAfterDelete,
} from '../hooks/revalidateNavigation'
import { slug } from '@/fields/slug'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: {
    singular: { vi: 'Danh mục tin tức', en: 'Post category' },
    plural: { vi: 'Danh mục tin tức', en: 'Post categories' },
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: { vi: 'Tin tức', en: 'News' },
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      label: { vi: 'Tên danh mục', en: 'Title' },
      type: 'text',
      localized: true,
      required: true,
    },
    // Declared here (instead of letting the nested-docs plugin add them) to give them Vietnamese labels
    createParentField('categories', {
      label: { vi: 'Danh mục cha', en: 'Parent category' },
      admin: { position: 'sidebar' },
    }),
    createBreadcrumbsField('categories', {
      label: { vi: 'Đường dẫn phân cấp (tự động)', en: 'Breadcrumbs' },
      // Computed by the nested-docs plugin from the parent chain; editors never need to touch it
      admin: { hidden: true },
    }),
    slug({
      position: undefined,
    }),
  ],
  hooks: {
    afterChange: [revalidateNavigationAfterChange],
    afterDelete: [revalidateNavigationAfterDelete],
  },
}
