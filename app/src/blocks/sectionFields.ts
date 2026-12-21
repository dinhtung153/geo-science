import type { Field } from 'payload'

/** Title, intro and "see all" label shared by the home page section blocks */
export const sectionFields = (defaults: { title: string; seeAll?: string }): Field[] => [
  {
    name: 'title',
    label: { vi: 'Tiêu đề', en: 'Title' },
    type: 'text',
    defaultValue: defaults.title,
  },
  {
    name: 'intro',
    label: { vi: 'Giới thiệu ngắn', en: 'Intro' },
    type: 'textarea',
  },
  ...(defaults.seeAll
    ? [
        {
          name: 'seeAllLabel',
          label: { vi: 'Chữ trên link "xem tất cả"', en: '"See all" link text' },
          type: 'text',
          defaultValue: defaults.seeAll,
          admin: { description: { vi: 'Để trống để ẩn link', en: 'Leave empty to hide the link' } },
        } satisfies Field,
      ]
    : []),
]

export const limitField = (
  defaultValue: number,
  max = 24,
  label = { vi: 'Số mục hiển thị', en: 'Number of items' },
): Field => ({
  name: 'limit',
  label,
  type: 'number',
  defaultValue,
  min: 1,
  max,
})
