import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'

/** Partner / brand logos shown in the partners strip. Drag rows in the list view to reorder. */
export const Partners: CollectionConfig = {
  slug: 'partners',
  labels: {
    singular: { vi: 'Đối tác', en: 'Partner' },
    plural: { vi: 'Đối tác', en: 'Partners' },
  },
  orderable: true,
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: { vi: 'Nội dung', en: 'Content' },
    useAsTitle: 'name',
    defaultColumns: ['name', 'logo', 'kind', 'isDistributor', 'website'],
  },
  fields: [
    {
      name: 'name',
      label: { vi: 'Tên đối tác', en: 'Name' },
      type: 'text',
      required: true,
    },
    {
      name: 'logo',
      label: { vi: 'Logo', en: 'Logo' },
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: {
          vi: 'Không bắt buộc: hãng chưa có logo sẽ hiện tên dạng chữ.',
          en: 'Optional: brands without a logo are shown as a text wordmark.',
        },
      },
    },
    {
      name: 'kind',
      label: { vi: 'Loại', en: 'Type' },
      type: 'select',
      defaultValue: 'partner',
      options: [
        { label: { vi: 'Hãng sản xuất thiết bị', en: 'Manufacturer' }, value: 'manufacturer' },
        { label: { vi: 'Đối tác, khách hàng', en: 'Partner or client' }, value: 'partner' },
      ],
    },
    {
      name: 'website',
      label: { vi: 'Website', en: 'Website' },
      type: 'text',
      admin: { description: 'https://...' },
    },
    {
      name: 'country',
      label: { vi: 'Quốc gia', en: 'Country' },
      type: 'text',
      localized: true,
    },
    {
      name: 'isDistributor',
      label: { vi: 'Là nhà phân phối chính thức', en: 'Official distributor' },
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: {
          vi: 'Đánh dấu nếu công ty là nhà phân phối chính thức của hãng này',
          en: 'Tick if the company is an official distributor of this brand',
        },
      },
    },
  ],
}
