import type { CollectionConfig } from 'payload'
import { slug } from '@/fields/slug'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import {
  revalidateNavigationAfterChange,
  revalidateNavigationAfterDelete,
} from '../hooks/revalidateNavigation'

/** Project types, e.g. bridges, tunnels, dams, metro */
export const ProjectCategories: CollectionConfig = {
  slug: 'project-categories',
  labels: {
    singular: { vi: 'Loại dự án', en: 'Project type' },
    plural: { vi: 'Loại dự án', en: 'Project types' },
  },
  orderable: true,
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: { vi: 'Dự án', en: 'Projects' },
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug'],
  },
  fields: [
    {
      name: 'title',
      label: { vi: 'Tên loại dự án', en: 'Title' },
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'image',
      label: { vi: 'Ảnh đại diện', en: 'Image' },
      type: 'upload',
      relationTo: 'media',
    },
    slug({ position: undefined }),
  ],
  hooks: {
    afterChange: [revalidateNavigationAfterChange],
    afterDelete: [revalidateNavigationAfterDelete],
  },
}
