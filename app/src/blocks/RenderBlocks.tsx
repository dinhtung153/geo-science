import React, { Fragment } from 'react'

import type { Page } from '@/payload-types'
import type { Locale } from '@/i18n/config'

import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { CallToActionSection } from '@/blocks/CallToAction/Section'
import { ContentBlock } from '@/blocks/Content/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { ServicesGridBlock } from '@/blocks/ServicesGrid/Component'
import { ProductTabsBlock } from '@/blocks/ProductTabs/Component'
import { FeaturedProjectsBlock } from '@/blocks/FeaturedProjects/Component'
import { LatestPostsBlock } from '@/blocks/LatestPosts/Component'
import { PartnersStripBlock } from '@/blocks/PartnersStrip/Component'
import { ContactInfoBlock } from '@/blocks/ContactInfo/Component'
import { TimelineBlock } from '@/blocks/Timeline/Component'
import { KeyFiguresBlock } from '@/blocks/KeyFigures/Component'
import { SolutionsBlock } from '@/blocks/Solutions/Component'

const blockComponents = {
  archive: ArchiveBlock,
  content: ContentBlock,
  cta: CallToActionSection,
  formBlock: FormBlock,
  mediaBlock: MediaBlock,
  servicesGrid: ServicesGridBlock,
  productTabs: ProductTabsBlock,
  featuredProjects: FeaturedProjectsBlock,
  latestPosts: LatestPostsBlock,
  partnersStrip: PartnersStripBlock,
  contactInfo: ContactInfoBlock,
  timeline: TimelineBlock,
  keyFigures: KeyFiguresBlock,
  solutions: SolutionsBlock,
}

/** Section blocks that manage their own full-width background and spacing */
const fullBleedBlocks = new Set<string>([
  'servicesGrid',
  'productTabs',
  'featuredProjects',
  'latestPosts',
  'partnersStrip',
  'contactInfo',
  'timeline',
  'keyFigures',
  'cta',
  'solutions',
])

export const RenderBlocks: React.FC<{
  blocks: Page['layout'][0][]
  locale: Locale
}> = (props) => {
  const { blocks, locale } = props

  const hasBlocks = blocks && Array.isArray(blocks) && blocks.length > 0

  if (hasBlocks) {
    return (
      <Fragment>
        {blocks.map((block, index) => {
          const { blockType } = block

          if (blockType && blockType in blockComponents) {
            const Block = blockComponents[blockType]

            if (Block && fullBleedBlocks.has(blockType)) {
              return (
                <Fragment key={index}>
                  {/* @ts-expect-error there may be some mismatch between the expected types here */}
                  <Block {...block} locale={locale} />
                </Fragment>
              )
            }

            if (Block) {
              return (
                <div className="my-16" key={index}>
                  {/* @ts-expect-error there may be some mismatch between the expected types here */}
                  <Block {...block} disableInnerContainer locale={locale} />
                </div>
              )
            }
          }
          return null
        })}
      </Fragment>
    )
  }

  return null
}
