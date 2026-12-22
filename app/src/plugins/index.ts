import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { searchPlugin } from '@payloadcms/plugin-search'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { Plugin } from 'payload'
import { revalidateRedirects } from '@/hooks/revalidateRedirects'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { searchFields } from '@/search/fieldOverrides'
import { beforeSyncWithSearch } from '@/search/beforeSync'

import { Page, Post } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'
import { collectionRoutes, getDocPath, type RoutedCollection } from '@/utilities/routes'
import { localizePath, defaultLocale, isLocale } from '@/i18n/config'

const generateTitle: GenerateTitle<Post | Page> = ({ doc }) => {
  return doc?.title || ''
}

const generateURL: GenerateURL<Post | Page> = ({ doc, collectionSlug, locale }) => {
  const url = getServerSideURL()
  if (!doc?.slug || !collectionSlug || !(collectionSlug in collectionRoutes)) return url

  const path = getDocPath(collectionSlug as RoutedCollection, doc.slug)
  return `${url}${localizePath(path, isLocale(locale) ? locale : defaultLocale)}`
}

export const plugins: Plugin[] = [
  redirectsPlugin({
    collections: ['pages', 'posts', 'products', 'services', 'projects'],
    overrides: {
      // @ts-expect-error - This is a valid override, mapped fields don't resolve to the same type
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'from') {
            return {
              ...field,
              admin: {
                description: {
                  vi: 'Đường dẫn cũ, ví dụ /san-pham-cu. Website tự cập nhật sau khi lưu.',
                  en: 'The old path, e.g. /old-product. The website updates after saving.',
                },
              },
            }
          }
          return field
        })
      },
      hooks: {
        afterChange: [revalidateRedirects],
      },
      labels: {
        singular: { vi: 'Chuyển hướng', en: 'Redirect' },
        plural: { vi: 'Chuyển hướng (redirect)', en: 'Redirects' },
      },
      admin: {
        group: { vi: 'Hệ thống', en: 'System' },
        description: {
          vi: 'Chuyển người xem từ đường dẫn cũ sang trang mới, ví dụ khi đổi slug hoặc chuyển từ website cũ.',
          en: 'Send visitors from an old URL to a new page, e.g. after changing a slug or moving from an old site.',
        },
      },
    },
  }),
  nestedDocsPlugin({
    collections: ['categories', 'product-categories'],
    generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
  }),
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  formBuilderPlugin({
    fields: {
      payment: false,
    },
    formOverrides: {
      labels: {
        singular: { vi: 'Form', en: 'Form' },
        plural: { vi: 'Form', en: 'Forms' },
      },
      admin: {
        group: { vi: 'Form liên hệ', en: 'Contact forms' },
        description: {
          vi: 'Các form trên website (liên hệ, báo giá). Gắn form vào trang bằng khối "Thông tin liên hệ + form" hoặc "Form".',
          en: 'Website forms (contact, quote). Add a form to a page with the "Contact details + form" or "Form" block.',
        },
      },
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'confirmationMessage') {
            return {
              ...field,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    FixedToolbarFeature(),
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                  ]
                },
              }),
            }
          }
          return field
        })
      },
    },
    formSubmissionOverrides: {
      labels: {
        singular: { vi: 'Yêu cầu đã nhận', en: 'Form submission' },
        plural: { vi: 'Yêu cầu đã nhận', en: 'Form submissions' },
      },
      admin: {
        group: { vi: 'Form liên hệ', en: 'Contact forms' },
        description: {
          vi: 'Các yêu cầu khách hàng gửi qua form trên website, mới nhất ở trên cùng.',
          en: 'Requests sent through the website forms, newest first.',
        },
        defaultColumns: ['form', 'createdAt'],
      },
      defaultSort: '-createdAt',
    },
  }),
  searchPlugin({
    collections: ['posts', 'products', 'services', 'projects'],
    localize: true,
    beforeSync: beforeSyncWithSearch,
    searchOverrides: {
      labels: {
        singular: { vi: 'Kết quả tìm kiếm', en: 'Search result' },
        plural: { vi: 'Chỉ mục tìm kiếm', en: 'Search results' },
      },
      admin: {
        group: { vi: 'Hệ thống', en: 'System' },
        defaultColumns: ['title'],
        useAsTitle: 'title',
        description: {
          vi: 'Danh sách được tạo tự động để phục vụ ô tìm kiếm trên website. Tự cập nhật khi sản phẩm, dịch vụ, dự án hoặc tin tức được tạo hay sửa, không cần chỉnh tay.',
          en: 'Generated automatically for the website search. It updates itself when products, services, projects or posts are created or edited; no need to edit it.',
        },
      },
      fields: ({ defaultFields }) => {
        const labels: Record<string, { vi: string; en: string }> = {
          title: { vi: 'Tiêu đề', en: 'Title' },
          priority: { vi: 'Độ ưu tiên', en: 'Priority' },
          doc: { vi: 'Nội dung gốc', en: 'Document' },
        }
        const translated = defaultFields.map((field) =>
          'name' in field && labels[field.name] ? { ...field, label: labels[field.name] } : field,
        )
        return [...translated, ...searchFields]
      },
    },
  }),
  // Media files go to Vercel Blob when BLOB_READ_WRITE_TOKEN is set (on Vercel); without it
  // (local development) they stay on disk. alwaysInsertFields keeps the database schema the
  // same in both cases, so one set of migrations works everywhere.
  vercelBlobStorage({
    enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    token: process.env.BLOB_READ_WRITE_TOKEN,
    alwaysInsertFields: true,
    addRandomSuffix: true,
    // Upload straight from the browser to Blob, past Vercel's 4.5 MB request body limit
    clientUploads: true,
    collections: { media: true },
  }),
]
