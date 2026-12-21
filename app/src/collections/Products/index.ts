import type { CollectionConfig } from 'payload'
import { slug } from '@/fields/slug'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { contentEditor } from '../../fields/contentEditor'
import { seoTab } from '../../fields/seo'
import { createRevalidateHooks } from '../../hooks/revalidateContent'
import { populatePublishedAt } from '../../hooks/populatePublishedAt'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import type { Product } from '../../payload-types'

const { afterChange, afterDelete } = createRevalidateHooks<Product>('/products')

export const Products: CollectionConfig<'products'> = {
  slug: 'products',
  labels: {
    singular: { vi: 'Sản phẩm', en: 'Product' },
    plural: { vi: 'Sản phẩm', en: 'Products' },
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  // Fields returned when a product is referenced from another document (cards, related products)
  defaultPopulate: {
    title: true,
    slug: true,
    category: true,
    images: true,
    excerpt: true,
    brand: true,
  },
  admin: {
    group: { vi: 'Sản phẩm', en: 'Products' },
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'brand', 'featured', '_status', 'updatedAt'],
    livePreview: {
      url: ({ data, req }) => generatePreviewPath({ slug: data?.slug, collection: 'products', req }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({ slug: data?.slug as string, collection: 'products', req }),
  },
  fields: [
    {
      name: 'title',
      label: { vi: 'Tên sản phẩm', en: 'Product name' },
      type: 'text',
      localized: true,
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: { vi: 'Thông tin chung', en: 'General' },
          fields: [
            {
              name: 'images',
              label: { vi: 'Hình ảnh', en: 'Images' },
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              admin: {
                description: {
                  vi: 'Ảnh đầu tiên là ảnh đại diện',
                  en: 'The first image is used as the main image',
                },
              },
            },
            {
              name: 'excerpt',
              label: { vi: 'Mô tả ngắn', en: 'Short description' },
              type: 'textarea',
              localized: true,
            },
            {
              name: 'features',
              label: { vi: 'Tính năng nổi bật', en: 'Key features' },
              type: 'array',
              localized: true,
              admin: { initCollapsed: false },
              fields: [
                {
                  name: 'text',
                  label: { vi: 'Tính năng', en: 'Feature' },
                  type: 'text',
                  required: true,
                },
              ],
            },
            {
              name: 'overview',
              label: { vi: 'Tổng quan', en: 'Overview' },
              type: 'richText',
              editor: contentEditor,
              localized: true,
            },
          ],
        },
        {
          label: { vi: 'Thông số kỹ thuật', en: 'Specifications' },
          fields: [
            {
              name: 'specifications',
              label: { vi: 'Thông số kỹ thuật', en: 'Specifications' },
              type: 'array',
              localized: true,
              admin: {
                description: {
                  vi: 'Mỗi dòng là một cặp Tên thông số – Giá trị, ví dụ: Điện áp – 9 đến 18 VDC',
                  en: 'One row per label/value pair, e.g. Supply voltage – 9 to 18 VDC',
                },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'label',
                      label: { vi: 'Thông số', en: 'Label' },
                      type: 'text',
                      required: true,
                      admin: { width: '40%' },
                    },
                    {
                      name: 'value',
                      label: { vi: 'Giá trị', en: 'Value' },
                      type: 'text',
                      required: true,
                      admin: { width: '60%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'documents',
              label: { vi: 'Tài liệu (datasheet, catalogue, hướng dẫn)', en: 'Documents' },
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'label',
                      label: { vi: 'Tên tài liệu', en: 'Label' },
                      type: 'text',
                      localized: true,
                      required: true,
                      admin: { width: '50%' },
                    },
                    {
                      name: 'file',
                      label: { vi: 'File', en: 'File' },
                      type: 'upload',
                      relationTo: 'media',
                      required: true,
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: { vi: 'Liên kết', en: 'Relations' },
          fields: [
            {
              name: 'relatedProducts',
              label: { vi: 'Sản phẩm liên quan', en: 'Related products' },
              type: 'relationship',
              relationTo: 'products',
              hasMany: true,
              filterOptions: ({ id }) => ({ id: { not_in: [id] } }),
              admin: {
                description: {
                  vi: 'Để trống sẽ tự lấy các sản phẩm cùng danh mục',
                  en: 'Leave empty to show products from the same category',
                },
              },
            },
          ],
        },
        seoTab,
      ],
    },
    {
      name: 'category',
      label: { vi: 'Danh mục', en: 'Category' },
      type: 'relationship',
      relationTo: 'product-categories',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'brand',
      label: { vi: 'Hãng sản xuất', en: 'Brand' },
      type: 'relationship',
      relationTo: 'partners',
      admin: { position: 'sidebar' },
    },
    {
      name: 'sku',
      label: { vi: 'Mã sản phẩm (model)', en: 'Model / SKU' },
      type: 'text',
      admin: { position: 'sidebar' },
    },
    {
      name: 'price',
      label: { vi: 'Giá (VNĐ)', en: 'Price (VND)' },
      type: 'number',
      min: 0,
      admin: {
        position: 'sidebar',
        description: { vi: 'Để trống sẽ hiển thị "Liên hệ"', en: 'Leave empty to show "Contact us"' },
      },
    },
    {
      name: 'featured',
      label: { vi: 'Sản phẩm nổi bật', en: 'Featured' },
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
