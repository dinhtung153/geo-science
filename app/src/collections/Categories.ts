import type { CollectionConfig } from 'payload'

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
      type: 'text',
      localized: true,
      required: true,
    },
    slug({
      position: undefined,
    }),
  ],
  hooks: {
    afterChange: [revalidateNavigationAfterChange],
    afterDelete: [revalidateNavigationAfterDelete],
  },
}
