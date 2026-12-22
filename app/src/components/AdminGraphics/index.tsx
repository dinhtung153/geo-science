import type { Payload } from 'payload'
import React from 'react'

import type { Media } from '@/payload-types'

/** The company logo uploaded in Site settings ("Thông tin công ty"), shared with the admin panel */
const getLogo = async (payload: Payload): Promise<{ url: string; alt: string } | null> => {
  try {
    const settings = await payload.findGlobal({ slug: 'site-settings', depth: 1 })
    const logo = settings.logo as Media | null | undefined
    if (logo && typeof logo === 'object' && logo.url) {
      return { url: logo.url, alt: logo.alt || settings.shortName || settings.companyName || 'Logo' }
    }
  } catch {
    // Fall back to the text name below if settings cannot be read
  }
  return null
}

/** Login page logo */
export const AdminLogo = async ({ payload }: { payload: Payload }) => {
  const logo = await getLogo(payload)
  if (!logo) return <span style={{ fontSize: '1.75rem', fontWeight: 800 }}>Geo Science</span>
  // eslint-disable-next-line @next/next/no-img-element
  return <img alt={logo.alt} src={logo.url} style={{ display: 'block', maxHeight: 72, maxWidth: 280, width: 'auto' }} />
}

/** Small mark in the admin header (top left) */
export const AdminIcon = async ({ payload }: { payload: Payload }) => {
  const logo = await getLogo(payload)
  if (!logo) return <span style={{ fontWeight: 800 }}>GS</span>
  // eslint-disable-next-line @next/next/no-img-element
  return <img alt={logo.alt} src={logo.url} style={{ display: 'block', height: 26, maxWidth: 120, objectFit: 'contain', width: 'auto' }} />
}
