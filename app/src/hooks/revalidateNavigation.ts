import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidateTag } from 'next/cache'

/** For collections whose titles/slugs appear in generated menus (categories, project types) */
export const revalidateNavigationAfterChange: CollectionAfterChangeHook = ({ doc, req }) => {
  if (!req.context.disableRevalidate) revalidateTag('navigation', 'max')
  return doc
}

export const revalidateNavigationAfterDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  if (!req.context.disableRevalidate) revalidateTag('navigation', 'max')
  return doc
}
