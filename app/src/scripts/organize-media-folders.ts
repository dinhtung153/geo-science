/**
 * Sorts the media library into folders by where each file is used:
 *
 *   Thương hiệu Geo Science   logos from Site settings
 *   Logo đối tác              partner and manufacturer logos
 *   Sản phẩm / <nhóm>         product photos, one sub-folder per top-level product category
 *   Datasheet                 product documents
 *   Dự án                     project covers and galleries
 *   Dịch vụ                   service images
 *   Tin tức                   post images
 *   Trang chủ & giới thiệu    images used in page heroes and blocks
 *   Khác                      anything not referenced
 *
 *   pnpm media:folders
 *
 * Safe to run again: folders are reused by name, and every file is re-filed by its current use.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

// A fresh context per call: the cloud-storage plugin sets flags on req.context while it
// uploads, so a shared object makes concurrent uploads skip the storage adapter
const ctx = () => ({ context: { disableRevalidate: true } as Record<string, unknown> })

const idOf = (v: unknown): number | null =>
  typeof v === 'number' ? v : v && typeof v === 'object' && 'id' in v ? (v as { id: number }).id : null

/** Every media id referenced anywhere inside a document (uploads, blocks, rich text) */
const collectMediaIds = (value: unknown, out: Set<number>, mediaIds: Set<number>) => {
  if (Array.isArray(value)) value.forEach((v) => collectMediaIds(v, out, mediaIds))
  else if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>
    // Lexical upload node or a relationship object pointing at media
    if (obj.relationTo === 'media') {
      const id = idOf(obj.value)
      if (id && mediaIds.has(id)) out.add(id)
    }
    for (const [key, v] of Object.entries(obj)) {
      if (['media', 'image', 'heroImage', 'coverImage', 'logo', 'logoOnDark', 'file'].includes(key)) {
        const id = idOf(v)
        if (id && mediaIds.has(id)) out.add(id)
      }
      collectMediaIds(v, out, mediaIds)
    }
  }
}

const main = async () => {
  const payload = await getPayload({ config })
  const find = async (collection: string, depth = 0) =>
    (await payload.find({ collection: collection as any, depth, limit: 10000, pagination: false })).docs as any[]

  const allMedia = await find('media')
  const mediaIds = new Set<number>(allMedia.map((m) => m.id))

  // ---------- Folders ----------
  const folders = await find('payload-folders')
  const folderId = async (name: string, parent?: number): Promise<number> => {
    const existing = folders.find((f) => f.name === name && (idOf(f.folder) ?? undefined) === parent)
    if (existing) return existing.id
    const doc = await payload.create({
      collection: 'payload-folders',
      data: { name, folder: parent ?? null, folderType: ['media'] } as any,
      ...ctx(),
    })
    folders.push(doc)
    return doc.id as number
  }

  // First match wins, so more specific uses are assigned first
  const assignment = new Map<number, number>()
  const assign = (ids: Iterable<number>, folder: number) => {
    for (const id of ids) if (!assignment.has(id)) assignment.set(id, folder)
  }

  // Company logos
  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  assign([idOf(settings.logo), idOf(settings.logoOnDark)].filter((x): x is number => Boolean(x)), await folderId('Thương hiệu Geo Science'))

  // Partner logos
  const partners = await find('partners')
  assign(partners.map((p) => idOf(p.logo)).filter((x): x is number => Boolean(x)), await folderId('Logo đối tác'))

  // Products: documents first, then photos by top-level category
  const products = await find('products')
  const datasheets = await folderId('Datasheet')
  assign(products.flatMap((p) => (p.documents || []).map((d: any) => idOf(d.file))).filter(Boolean), datasheets)

  const categories = await find('product-categories')
  const byId = new Map(categories.map((c) => [c.id, c]))
  const rootOf = (id: number | null) => {
    let current = id ? byId.get(id) : undefined
    while (current && idOf(current.parent)) current = byId.get(idOf(current.parent)!)
    return current
  }
  const productsFolder = await folderId('Sản phẩm')
  for (const product of products) {
    const root = rootOf(idOf(product.category))
    const target = root ? await folderId(root.title, productsFolder) : productsFolder
    assign((product.images || []).map(idOf).filter(Boolean), target)
  }

  // Projects, services, posts
  const projects = await find('projects')
  assign(
    projects.flatMap((p) => [idOf(p.coverImage), ...(p.gallery || []).map(idOf)]).filter(Boolean) as number[],
    await folderId('Dự án'),
  )
  const services = await find('services')
  const serviceIds = new Set<number>()
  services.forEach((s) => collectMediaIds(s, serviceIds, mediaIds))
  assign(serviceIds, await folderId('Dịch vụ'))
  const posts = await find('posts')
  const postIds = new Set<number>()
  posts.forEach((p) => collectMediaIds(p, postIds, mediaIds))
  assign(postIds, await folderId('Tin tức'))

  // Pages (hero images, solution cards, media blocks)
  const pages = await find('pages')
  const pageIds = new Set<number>()
  pages.forEach((p) => collectMediaIds(p, pageIds, mediaIds))
  assign(pageIds, await folderId('Trang chủ & giới thiệu'))

  // Anything left over
  const unused = allMedia.map((m) => m.id).filter((id) => !assignment.has(id))
  if (unused.length) assign(unused, await folderId('Khác'))

  // ---------- Move files ----------
  let moved = 0
  for (const media of allMedia) {
    const target = assignment.get(media.id)
    if (target && idOf(media.folder) !== target) {
      await payload.update({ collection: 'media', id: media.id, data: { folder: target } as any, ...ctx() })
      moved++
    }
  }

  const counts = new Map<number, number>()
  for (const f of assignment.values()) counts.set(f, (counts.get(f) || 0) + 1)
  const label = (id: number) => {
    const f = folders.find((x) => x.id === id)
    const parent = f && idOf(f.folder) ? folders.find((x) => x.id === idOf(f.folder)) : null
    return parent ? `${parent.name} / ${f.name}` : f?.name
  }
  for (const [id, n] of [...counts.entries()].sort((a, b) => String(label(a[0])).localeCompare(String(label(b[0]))))) {
    console.log(`  ${label(id)}: ${n}`)
  }
  console.log(`Filed ${allMedia.length} files into folders (${moved} moved).`)
  process.exit(0)
}

try {
  await main()
} catch (err) {
  console.error(err)
  process.exit(1)
}
