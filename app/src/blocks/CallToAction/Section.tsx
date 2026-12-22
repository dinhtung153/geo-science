import React from 'react'

import type { CallToActionBlock as CTABlockProps } from '@/payload-types'
import type { Locale } from '@/i18n/config'

import { getCachedGlobal } from '@/utilities/getGlobals'
import { CallToActionBlock } from './Component'

/** Page-level CTA: adds the hotline and email from Site settings */
export const CallToActionSection: React.FC<CTABlockProps & { locale?: Locale }> = async ({ locale = 'vi', ...props }) => {
  const settings = await getCachedGlobal('site-settings', 1, locale)()
  return <CallToActionBlock {...props} contact={{ hotline: settings.hotlines?.[0]?.number, email: settings.email }} />
}
