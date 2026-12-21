import type { Block } from 'payload'

import { limitField, sectionFields } from '../sectionFields'

export const LatestPosts: Block = {
  slug: 'latestPosts',
  interfaceName: 'LatestPostsBlock',
  labels: {
    singular: { vi: 'Tin tức mới', en: 'Latest posts' },
    plural: { vi: 'Tin tức mới', en: 'Latest posts' },
  },
  fields: [
    ...sectionFields({ title: 'Tin tức', seeAll: 'Xem tất cả tin' }),
    {
      name: 'categories',
      label: { vi: 'Chỉ lấy tin thuộc danh mục', en: 'Only from categories' },
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
    },
    limitField(4, 7),
  ],
}
