import type { GlobalAfterChangeHook } from 'payload'

import { revalidateTag } from 'next/cache'

/** Revalidates every page that read this global through getCachedGlobal */
export const revalidateGlobal =
  (slug: string): GlobalAfterChangeHook =>
  ({ doc, req: { payload, context } }) => {
    if (!context.disableRevalidate) {
      payload.logger.info(`Revalidating global ${slug}`)
      revalidateTag(`global_${slug}`, 'max')
    }
    return doc
  }
