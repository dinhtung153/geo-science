import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, TypeWithID } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

import { allLocalizedPaths } from '@/i18n/config'

type ContentDoc = TypeWithID & { slug?: string | null; _status?: 'draft' | 'published' | null }

/**
 * Builds afterChange/afterDelete hooks that revalidate a collection's detail page, its listing
 * page and its sitemap in every locale. `routePrefix` is the public path, e.g. "/products".
 */
export const createRevalidateHooks = <T extends ContentDoc>(routePrefix: string) => {
  const revalidate = (slug?: string | null) => {
    const paths = [routePrefix, ...(slug ? [`${routePrefix}/${slug}`] : [])]
    paths.flatMap(allLocalizedPaths).forEach((path) => revalidatePath(path))
    revalidateTag('content-sitemap', 'max')
    // Titles/slugs may appear in generated menus
    revalidateTag('navigation', 'max')
  }

  const afterChange: CollectionAfterChangeHook<T> = ({ doc, previousDoc, req }) => {
    if (req.context.disableRevalidate) return doc

    // Collections without drafts have no _status: treat them as always published
    const isPublished = !('_status' in doc) || doc._status === 'published'
    const wasPublished = previousDoc && (!('_status' in previousDoc) || previousDoc._status === 'published')

    if (isPublished) {
      req.payload.logger.info(`Revalidating ${routePrefix}/${doc.slug ?? ''}`)
      revalidate(doc.slug)
    }
    if (wasPublished && (!isPublished || previousDoc.slug !== doc.slug)) {
      revalidate(previousDoc.slug)
    }
    return doc
  }

  const afterDelete: CollectionAfterDeleteHook<T> = ({ doc, req }) => {
    if (!req.context.disableRevalidate) revalidate(doc?.slug)
    return doc
  }

  return { afterChange, afterDelete }
}
