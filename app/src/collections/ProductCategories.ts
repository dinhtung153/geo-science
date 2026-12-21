import type { CollectionConfig } from 'payload'
import { slug } from '@/fields/slug'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import {
  revalidateNavigationAfterChange,
  revalidateNavigationAfterDelete,
} from '../hooks/revalidateNavigation'

/** Product categories, nested (e.g. "Geotechnical monitoring" > "Piezometers") via the nested-docs plugin */
export const ProductCategories: CollectionConfig = {
  slug: 'product-categories',
  labels: {
    singular: { vi: 'Danh mục sản phẩm', en: 'Product category' },
    plural: { vi: 'Danh mục sản phẩm', en: 'Product categories' },
  },
  orderable: true,
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: { vi: 'Sản phẩm', en: 'Products' },
    useAsTitle: 'title',
    defaultColumns: ['title', 'parent', 'slug'],
  },
  fields: [
    {
      name: 'title',
      label: { vi: 'Tên danh mục', en: 'Title' },
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'description',
      label: { vi: 'Mô tả ngắn', en: 'Short description' },
      type: 'textarea',
      localized: true,
    },
    {
      name: 'image',
      label: { vi: 'Ảnh đại diện', en: 'Image' },
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'showOnHome',
      label: { vi: 'Hiển thị thành tab ở trang chủ', en: 'Show as a tab on the home page' },
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    slug({ position: undefined }),
  ],
  hooks: {
    afterChange: [revalidateNavigationAfterChange],
    afterDelete: [revalidateNavigationAfterDelete],
  },
}
