import React from 'react'

import type { Locale } from '@/i18n/config'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getCachedHeaderNavigation } from '@/utilities/getNavigation'
import { HeaderClient } from './Component.client'

export async function Header({ locale }: { locale: Locale }) {
  const [settings, navItems] = await Promise.all([
    getCachedGlobal('site-settings', 1, locale)(),
    getCachedHeaderNavigation(locale)(),
  ])

  return <HeaderClient navItems={navItems} settings={settings} />
}
