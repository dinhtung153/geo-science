import type { Block } from 'payload'

import { sectionFields } from '../sectionFields'

export const PartnersStrip: Block = {
  slug: 'partnersStrip',
  interfaceName: 'PartnersStripBlock',
  labels: {
    singular: { vi: 'Dải logo đối tác', en: 'Partner logos' },
    plural: { vi: 'Dải logo đối tác', en: 'Partner logos' },
  },
  fields: [
    ...sectionFields({ title: 'Đối tác và thương hiệu phân phối' }),
    {
      name: 'onlyDistributors',
      label: { vi: 'Chỉ hiện hãng mà công ty là nhà phân phối chính thức', en: 'Official distributors only' },
      type: 'checkbox',
      defaultValue: false,
    },
  ],
}
