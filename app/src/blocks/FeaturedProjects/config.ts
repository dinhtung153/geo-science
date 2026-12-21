import type { Block } from 'payload'

import { limitField, sectionFields } from '../sectionFields'

export const FeaturedProjects: Block = {
  slug: 'featuredProjects',
  interfaceName: 'FeaturedProjectsBlock',
  labels: {
    singular: { vi: 'Dự án nổi bật', en: 'Featured projects' },
    plural: { vi: 'Dự án nổi bật', en: 'Featured projects' },
  },
  fields: [
    ...sectionFields({ title: 'Dự án tiêu biểu', seeAll: 'Tất cả dự án' }),
    {
      name: 'projects',
      label: { vi: 'Chọn dự án', en: 'Projects' },
      type: 'relationship',
      relationTo: 'projects',
      hasMany: true,
      admin: {
        description: {
          vi: 'Để trống sẽ lấy các dự án có đánh dấu "Dự án nổi bật", mới nhất trước',
          en: 'Leave empty to use projects marked "Featured", newest first',
        },
      },
    },
    limitField(5, 9),
  ],
}
