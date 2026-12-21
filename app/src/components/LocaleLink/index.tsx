'use client'
import NextLink from 'next/link'
import React from 'react'

import { localizePath } from '@/i18n/config'
import { useLocale } from '@/i18n/useLocale'

type Props = React.ComponentProps<typeof NextLink>

/** Drop-in replacement for next/link that prefixes internal hrefs with the current locale */
const LocaleLink: React.FC<Props> = ({ href, ...rest }) => {
  const locale = useLocale()
  const localizedHref = typeof href === 'string' ? localizePath(href, locale) : href
  return <NextLink href={localizedHref} {...rest} />
}

export default LocaleLink
