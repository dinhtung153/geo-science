import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { Archive } from '../../blocks/ArchiveBlock/config'
import { CallToAction } from '../../blocks/CallToAction/config'
import { Content } from '../../blocks/Content/config'
import { FormBlock } from '../../blocks/Form/config'
import { MediaBlock } from '../../blocks/MediaBlock/config'
import { Solutions } from '../../blocks/Solutions/config'
import { ServicesGrid } from '../../blocks/ServicesGrid/config'
import { ProductTabs } from '../../blocks/ProductTabs/config'
import { FeaturedProjects } from '../../blocks/FeaturedProjects/config'
import { LatestPosts } from '../../blocks/LatestPosts/config'
import { PartnersStrip } from '../../blocks/PartnersStrip/config'
import { ContactInfo } from '../../blocks/ContactInfo/config'
import { Timeline } from '../../blocks/Timeline/config'
import { KeyFigures } from '../../blocks/KeyFigures/config'
import { hero } from '@/heros/config'
import { slug } from '@/fields/slug'
import { populatePublishedAt } from '../../hooks/populatePublishedAt'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateDelete, revalidatePage } from './hooks/revalidatePage'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

export const Pages: CollectionConfig<'pages'> = {
  slug: 'pages',
  labels: {
    singular: { vi: 'Trang', en: 'Page' },
    plural: { vi: 'Trang', en: 'Pages' },
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  // This config controls what's populated by default when a page is referenced
  // https://payloadcms.com/docs/queries/select#defaultpopulate-collection-config-property
  // Type safe if the collection slug generic is passed to `CollectionConfig` - `CollectionConfig<'pages'>
  defaultPopulate: {
    title: true,
    slug: true,
  },
  admin: {
    group: { vi: 'Nội dung', en: 'Content' },
    defaultColumns: ['title', 'slug', 'updatedAt'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'pages',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'pages',
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      label: { vi: 'Tiêu đề', en: 'Title' },
      type: 'text',
      localized: true,
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [hero],
          label: { vi: 'Banner', en: 'Hero' },
        },
        {
          fields: [
            {
              name: 'layout',
              label: { vi: 'Các khối nội dung', en: 'Layout' },
              type: 'blocks',
              localized: true,
              blocks: [
                Solutions,
                ServicesGrid,
                ProductTabs,
                FeaturedProjects,
                LatestPosts,
                PartnersStrip,
                ContactInfo,
                Timeline,
                KeyFigures,
                CallToAction,
                Content,
                MediaBlock,
                Archive,
                FormBlock,
              ],
              required: true,
              admin: {
                initCollapsed: true,
              },
            },
          ],
          label: { vi: 'Nội dung', en: 'Content' },
        },
        {
          name: 'meta',
          label: 'SEO',
          localized: true,
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              hasGenerateFn: true,
            }),
            MetaImageField({
              relationTo: 'media',
            }),

            MetaDescriptionField({}),
            PreviewField({
              // if the `generateUrl` function is configured
              hasGenerateFn: true,

              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'publishedAt',
      label: { vi: 'Ngày đăng', en: 'Published at' },
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
    slug(),
  ],
  hooks: {
    afterChange: [revalidatePage],
    beforeChange: [populatePublishedAt],
    afterDelete: [revalidateDelete],
  },
  versions: {
    drafts: {
      autosave: {
        interval: 100, // We set this interval for optimal live preview
      },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
}
