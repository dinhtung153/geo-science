import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'

import { allLocalizedPaths } from '@/i18n/config'
import { getDocPath } from '@/utilities/routes'

/** Products, services, projects and their category pages, in every locale */
const getContentSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const SITE_URL =
      process.env.NEXT_PUBLIC_SERVER_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || 'https://example.com'
    const now = new Date().toISOString()

    const entries: { path: string; lastmod: string }[] = [
      '/products',
      '/services',
      '/projects',
    ].map((path) => ({ path, lastmod: now }))

    for (const collection of ['products', 'services', 'projects'] as const) {
      const { docs } = await payload.find({
        collection,
        overrideAccess: false,
        draft: false,
        depth: 0,
        limit: 5000,
        pagination: false,
        where: { _status: { equals: 'published' } },
        select: { slug: true, updatedAt: true },
      })
      for (const doc of docs) {
        if (doc.slug) entries.push({ path: getDocPath(collection, doc.slug), lastmod: doc.updatedAt || now })
      }
    }

    for (const [collection, prefix] of [
      ['product-categories', '/products/category'],
      ['project-categories', '/projects/category'],
      ['categories', '/posts/category'],
    ] as const) {
      const { docs } = await payload.find({
        collection,
        depth: 0,
        limit: 1000,
        pagination: false,
        select: { slug: true, updatedAt: true },
      })
      for (const doc of docs) {
        if (doc.slug) entries.push({ path: `${prefix}/${doc.slug}`, lastmod: doc.updatedAt || now })
      }
    }

    return entries.flatMap(({ path, lastmod }) =>
      allLocalizedPaths(path).map((p) => ({ loc: `${SITE_URL}${p}`, lastmod })),
    )
  },
  ['content-sitemap'],
  { tags: ['content-sitemap', 'navigation'] },
)

export async function GET() {
  return getServerSideSitemap(await getContentSitemap())
}
