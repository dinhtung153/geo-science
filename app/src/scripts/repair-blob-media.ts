/**
 * Re-uploads media whose file is missing from Vercel Blob (for example after a seed run that
 * created the media records without storing the files). Each record keeps its id, so every
 * product, project and page that points at it stays linked.
 *
 *   NODE_ENV=production DATABASE_URL=... BLOB_READ_WRITE_TOKEN=... pnpm media:repair-blob
 *
 * Source files are found by name among the URLs in scripts/geoscience-content.json and
 * scripts/seed-geoscience.ts, downloaded from geo-science.com.vn (or SEED_IMAGE_CACHE).
 */
import config from '@payload-config'
import { createHash } from 'crypto'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { getPayload } from 'payload'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const SITE = 'https://geo-science.com.vn'
const cacheDir = process.env.SEED_IMAGE_CACHE || path.join(os.tmpdir(), 'geoscience-seed-images')

/** Same file-name rule as the seed script */
const fileNameOf = (url: string) =>
  decodeURIComponent(path.basename(new URL(url).pathname)).replace(/[^\w.-]+/g, '-')

const mimeOf = (ext: string) =>
  ({ '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.pdf': 'application/pdf' })[
    ext
  ] || 'application/octet-stream'

const download = async (url: string): Promise<Buffer | null> => {
  const ext = path.extname(new URL(url).pathname).toLowerCase() || '.jpg'
  const file = path.join(cacheDir, createHash('sha1').update(url).digest('hex').slice(0, 16) + ext)
  if (fs.existsSync(file)) return fs.readFileSync(file)
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(encodeURI(decodeURI(url)), { headers: { 'User-Agent': 'Mozilla/5.0' } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return Buffer.from(await res.arrayBuffer())
    } catch {
      // retry
    }
  }
  return null
}

const main = async () => {
  const token = process.env.BLOB_READ_WRITE_TOKEN
  if (!token) throw new Error('BLOB_READ_WRITE_TOKEN is required')
  // vercel_blob_rw_<storeId>_<secret>
  const storeId = token.split('_')[3]?.toLowerCase()
  const blobBase = `https://${storeId}.public.blob.vercel-storage.com`

  // Every source URL the seed uses, indexed by the file name it was uploaded as
  const content = fs.readFileSync(path.join(dirname, 'geoscience-content.json'), 'utf-8')
  const seed = fs.readFileSync(path.join(dirname, 'seed-geoscience.ts'), 'utf-8')
  // Includes http:// links and datasheets hosted by manufacturers
  const urls = new Set<string>(content.match(/https?:\/\/[^"\s]+\.(?:jpe?g|png|gif|pdf)\b/gi) || [])
  for (const m of seed.matchAll(/(?:\$\{SITE\}|img\(')(\/pic\/[^'`)]+)/g)) urls.add(SITE + m[1])
  for (const m of seed.matchAll(/logo: '([^']+)'/g)) urls.add(`${SITE}/pic/AboutUs/${m[1]}`)
  const byName = new Map<string, string>()
  for (const url of urls) {
    try {
      byName.set(fileNameOf(url).toLowerCase(), url)
    } catch {
      // not a URL
    }
  }

  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'media', limit: 10000, pagination: false, depth: 0 })

  let fixed = 0
  const failed: string[] = []
  const repair = async (doc: (typeof docs)[number]) => {
    if (!doc.filename) return
    const head = await fetch(`${blobBase}/${encodeURIComponent(doc.filename)}`, { method: 'HEAD' })
    if (head.ok) return

    // Payload adds -1, -2... to avoid name clashes; the source file has the plain name
    const original = doc.filename.replace(/-\d+(\.[^.]+)$/, '$1').toLowerCase()
    const url = byName.get(original) || byName.get(doc.filename.toLowerCase())
    const data = url ? await download(url) : null
    if (!url || !data) {
      failed.push(doc.filename)
      return
    }
    const ext = path.extname(original)
    try {
      await payload.update({
        collection: 'media',
        id: doc.id,
        data: {},
        file: { data, mimetype: mimeOf(ext), name: path.basename(original), size: data.length },
        // A fresh context per call (the storage plugin flags req.context while uploading)
        context: { disableRevalidate: true },
      })
      fixed++
      if (fixed % 20 === 0) console.log(`  ${fixed} files uploaded...`)
    } catch (err) {
      failed.push(`${doc.filename} (${(err as Error).message})`)
    }
  }

  // Several uploads at a time; each has its own request context
  const queue = [...docs]
  const workers = Array.from({ length: Number(process.env.CONCURRENCY) || 6 }, async () => {
    while (queue.length) await repair(queue.shift()!)
  })
  await Promise.all(workers)

  console.log(`Checked ${docs.length} media files: ${fixed} re-uploaded to Blob, ${failed.length} failed.`)
  if (failed.length) console.log('Failed:\n  ' + failed.join('\n  '))
  process.exit(failed.length ? 1 : 0)
}

try {
  await main()
} catch (err) {
  console.error(err)
  process.exit(1)
}
