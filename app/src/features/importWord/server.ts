import { createServerFeature } from '@payloadcms/richtext-lexical'

/**
 * Adds an "Import from Word" button above the rich text editor.
 * The .docx is converted in the browser; embedded images are uploaded to Media
 * and inserted as Media blocks, so the editor must also have BlocksFeature with MediaBlock.
 */
export const ImportWordFeature = createServerFeature({
  key: 'importWord',
  feature: {
    ClientFeature: '@/features/importWord/client#ImportWordFeatureClient',
  },
})
