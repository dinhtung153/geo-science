import { slugField } from 'payload'

import { slugifyVi } from '@/utilities/slugify'

type SlugFieldArgs = NonNullable<Parameters<typeof slugField>[0]>

/** Payload's slugField with Vietnamese-aware slug generation */
export const slug = (args: SlugFieldArgs = {}) =>
  slugField({
    slugify: ({ valueToSlugify }) => slugifyVi(valueToSlugify),
    ...args,
  })
