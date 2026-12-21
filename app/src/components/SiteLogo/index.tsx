import React from 'react'

import type { Media as MediaType } from '@/payload-types'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

/** Uploaded logo from Site settings, or the brand name as text until a logo is uploaded */
export const SiteLogo: React.FC<{
  logo?: MediaType | number | null
  name: string
  className?: string
  priority?: boolean
}> = ({ logo, name, className, priority }) => {
  if (logo && typeof logo === 'object') {
    return (
      <Media
        alt={name}
        className={cn('flex items-center', className)}
        imgClassName="h-full w-auto object-contain"
        pictureClassName="h-full"
        priority={priority}
        resource={logo}
      />
    )
  }

  return (
    <span className={cn('flex items-center text-xl font-bold tracking-tight', className)}>{name}</span>
  )
}
