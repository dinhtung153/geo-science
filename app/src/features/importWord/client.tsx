'use client'

import { createClientFeature } from '@payloadcms/richtext-lexical/client'

import { ImportWordPlugin } from './ImportWordPlugin'

export const ImportWordFeatureClient = createClientFeature({
  plugins: [{ Component: ImportWordPlugin, position: 'aboveContainer' }],
})
