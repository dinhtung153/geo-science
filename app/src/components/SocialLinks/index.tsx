import { Facebook, Instagram, Linkedin, MessageCircle, Twitter, Youtube } from 'lucide-react'
import React from 'react'

import type { SiteSetting } from '@/payload-types'
import { cn } from '@/utilities/ui'

type Social = NonNullable<SiteSetting['socials']>[number]

const TextIcon: React.FC<{ text: string }> = ({ text }) => (
  <span className="text-[10px] font-bold leading-none">{text}</span>
)

const icons: Record<Social['platform'], React.ReactNode> = {
  facebook: <Facebook className="size-4" />,
  youtube: <Youtube className="size-4" />,
  linkedin: <Linkedin className="size-4" />,
  instagram: <Instagram className="size-4" />,
  x: <Twitter className="size-4" />,
  messenger: <MessageCircle className="size-4" />,
  zalo: <TextIcon text="Zalo" />,
  tiktok: <TextIcon text="TT" />,
  skype: <TextIcon text="S" />,
}

const names: Record<Social['platform'], string> = {
  facebook: 'Facebook',
  youtube: 'YouTube',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  x: 'X',
  messenger: 'Messenger',
  zalo: 'Zalo',
  tiktok: 'TikTok',
  skype: 'Skype',
}

export const SocialLinks: React.FC<{ socials?: Social[] | null; className?: string; itemClassName?: string }> = ({
  socials,
  className,
  itemClassName,
}) => {
  if (!socials?.length) return null

  return (
    <ul className={cn('flex items-center gap-2', className)}>
      {socials.map((social) => (
        <li key={social.id ?? social.url}>
          <a
            aria-label={names[social.platform]}
            className={cn(
              'flex size-7 items-center justify-center rounded-full transition-opacity hover:opacity-80',
              itemClassName,
            )}
            href={social.url}
            rel="noopener noreferrer"
            target="_blank"
            title={names[social.platform]}
          >
            {icons[social.platform]}
          </a>
        </li>
      ))}
    </ul>
  )
}
