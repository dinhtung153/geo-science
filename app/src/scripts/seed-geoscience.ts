/**
 * Loads Geo Science's real public content (from geo-science.com.vn) into the CMS:
 * product catalog, projects, services, news, partners, company settings, menus and pages.
 *
 *   pnpm seed:geoscience          only runs on an empty database
 *   pnpm seed:geoscience:force    deletes ALL pages, posts, products, services, projects, partners,
 *                                 categories, forms and media first
 *
 * Text comes from scripts/geoscience-content.json (extracted from the live site). Images are
 * downloaded from geo-science.com.vn; set SEED_IMAGE_CACHE to a folder to reuse downloads.
 * Nothing here is invented: where the source has no value (brand, specs, year) the field is left empty.
 */
import config from '@payload-config'
import { createHash } from 'crypto'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { getPayload, type CollectionSlug, type Payload } from 'payload'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const content = JSON.parse(fs.readFileSync(path.join(dirname, 'geoscience-content.json'), 'utf-8')) as Content

type Block = { type: 'p' | 'h3'; text: string } | { type: 'list'; items: string[] }
type Content = {
  categories: { slug: string; vi: string; en: string; children: { slug: string; vi: string; en: string }[] }[]
  products: {
    slug: string
    title: string
    brand: string | null
    category: string
    images: string[]
    specs: [string, string][]
    price: number | null
    excerpt: string | null
    blocks: Block[]
    datasheet: string | null
  }[]
  projects: {
    slug: string
    title: string
    category: string | null
    location: string | null
    client: string | null
    start: string | null
    end: string | null
    year: number | null
    excerpt: string | null
    description: string | null
    blocks: Block[]
    images: string[]
  }[]
  services: { slug: string; title: string; excerpt: string | null; blocks: Block[]; image: string | null; gallery: string[] }[]
  posts: {
    slug: string
    title: string
    date: string | null
    category: string | null
    excerpt: string | null
    blocks: Block[]
    image: string | null
  }[]
}

const SITE = 'https://geo-science.com.vn'
// A fresh context per call: the cloud-storage plugin sets flags on req.context while it
// uploads, so a shared object makes concurrent uploads skip the storage adapter
const ctx = () => ({ context: { disableRevalidate: true } as Record<string, unknown> })

const contentCollections: CollectionSlug[] = [
  'pages',
  'posts',
  'products',
  'services',
  'projects',
  'partners',
  'product-categories',
  'project-categories',
  'categories',
  'forms',
  'media',
]

// ---------- Lexical rich text ----------
const textNode = (t: string, bold = false) => ({
  type: 'text',
  text: t,
  format: bold ? 1 : 0,
  style: '',
  mode: 'normal',
  detail: 0,
  version: 1,
})
const node = (type: string, children: object[], extra: object = {}) => ({
  type,
  children,
  direction: 'ltr',
  format: '',
  indent: 0,
  version: 1,
  ...extra,
})
const p = (t: string) => node('paragraph', [textNode(t)], { textFormat: 0, textStyle: '' })
const h = (tag: 'h2' | 'h3', t: string) => node('heading', [textNode(t)], { tag })
const ul = (items: string[]) =>
  node(
    'list',
    items.map((item, i) => node('listitem', [textNode(item)], { value: i + 1 })),
    { listType: 'bullet', start: 1, tag: 'ul' },
  )
const richText = (...children: object[]) => ({ root: node('root', children) }) as any
const fromBlocks = (blocks: Block[]) =>
  blocks.length
    ? richText(
        ...blocks.map((b) => (b.type === 'list' ? ul(b.items) : b.type === 'h3' ? h('h3', b.text) : p(b.text))),
      )
    : undefined

/** "CUNG CẤP, LẮP ĐẶT HỆ THỐNG ..." -> "Cung cấp, lắp đặt hệ thống ..." keeping brand words */
const KEEP_UPPER = ['CAMPBELL', 'SCIENTIFIC', 'USA', 'GNSS', 'RTK', 'GMS', 'LPG']
const sentenceCase = (s: string) => {
  if (s !== s.toUpperCase()) return s
  const lower = s
    .split(' ')
    .map((w) => (KEEP_UPPER.includes(w) ? w : w.toLocaleLowerCase('vi')))
    .join(' ')
  const fixed = lower.replace('campbell scientific', 'Campbell Scientific').replace('CAMPBELL SCIENTIFIC', 'Campbell Scientific')
  return fixed.charAt(0).toLocaleUpperCase('vi') + fixed.slice(1)
}

// ---------- Images ----------
const cacheDir = process.env.SEED_IMAGE_CACHE || path.join(os.tmpdir(), 'geoscience-seed-images')
fs.mkdirSync(cacheDir, { recursive: true })

const mimeOf = (ext: string) =>
  ({ '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.pdf': 'application/pdf' })[
    ext
  ] || 'application/octet-stream'

const download = async (url: string): Promise<{ data: Buffer; ext: string } | null> => {
  const ext = path.extname(new URL(url).pathname).toLowerCase() || '.jpg'
  const file = path.join(cacheDir, createHash('sha1').update(url).digest('hex').slice(0, 16) + ext)
  if (fs.existsSync(file)) return { data: fs.readFileSync(file), ext }
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(encodeURI(decodeURI(url)), { headers: { 'User-Agent': 'Mozilla/5.0' } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = Buffer.from(await res.arrayBuffer())
      fs.writeFileSync(file, data)
      return { data, ext }
    } catch (err) {
      if (attempt === 2) console.warn(`  could not download ${url}: ${(err as Error).message}`)
    }
  }
  return null
}

const main = async () => {
  const payload = await getPayload({ config })
  const create = (args: Record<string, unknown>) => payload.create(args as any) as Promise<any>
  const update = (args: Record<string, unknown>) => payload.update(args as any) as Promise<any>
  const force = process.env.SEED_FORCE === '1' || process.argv.includes('--force')

  const counts = await Promise.all(contentCollections.map(async (c) => (await payload.count({ collection: c })).totalDocs))
  const existing = counts.reduce((a, b) => a + b, 0)
  if (existing > 0 && !force) {
    console.log(`The database already has ${existing} content documents. Run pnpm seed:geoscience:force to replace them.`)
    process.exit(1)
  }
  if (force) {
    // Redirects reference documents, so they go first
    await payload.delete({ collection: 'redirects', where: {}, ...ctx() })
    for (const collection of contentCollections) await payload.delete({ collection, where: {}, ...ctx() })
    console.log('Deleted existing content')
  }

  // Media are uploaded once per URL
  const mediaByUrl = new Map<string, number | null>()
  const media = async (url: string | null | undefined, alt: string): Promise<number | null> => {
    if (!url) return null
    if (mediaByUrl.has(url)) return mediaByUrl.get(url)!
    const file = await download(url)
    let id: number | null = null
    if (file) {
      const name = decodeURIComponent(path.basename(new URL(url).pathname)).replace(/[^\w.-]+/g, '-')
      try {
        const doc = await payload.create({
          collection: 'media',
          data: { alt: alt.slice(0, 250) },
          file: { data: file.data, mimetype: mimeOf(file.ext), name, size: file.data.length },
          ...ctx(),
        })
        id = doc.id as number
      } catch (err) {
        console.warn(`  could not upload ${url}: ${(err as Error).message}`)
      }
    }
    mediaByUrl.set(url, id)
    return id
  }
  const ids = (list: (number | null)[]) => list.filter((x): x is number => typeof x === 'number')

  // ---------- Company logo ----------
  console.log('Uploading logos...')
  const logo = await media(`${SITE}/pic/banner/Vie-Log_6_636580246402131221.png`, 'Geo Science')
  const logoFooter = await media(`${SITE}/pic/SystemWebsite/images/Logo.png`, 'Geo Science')

  // ---------- Partners ----------
  console.log('Creating partners and brands...')
  type PartnerSeed = { name: string; kind: 'manufacturer' | 'partner'; logo?: string; country?: [string, string]; distributor?: boolean }
  const partnerSeeds: PartnerSeed[] = [
    // Brands the company officially distributes (About page)
    { name: 'Geosense', kind: 'manufacturer', logo: '206-4_636582767809311731_HasThumb.png', country: ['Anh', 'UK'], distributor: true },
    { name: 'Campbell Scientific', kind: 'manufacturer', logo: 'log_637805434722798528_HasThumb.png', country: ['Mỹ', 'USA'], distributor: true },
    { name: 'BeanAir', kind: 'manufacturer', country: ['Đức', 'Germany'], distributor: true },
    { name: 'Whiteseis', kind: 'manufacturer', country: ['Mỹ', 'USA'], distributor: true },
    // Other manufacturers on the partner wall or in the product catalog
    { name: 'Geokon', kind: 'manufacturer', logo: 'downloa_636582767152334154_HasThumb.png', country: ['Mỹ', 'USA'] },
    { name: 'DGSI – Durham Geo Slope Indicator', kind: 'manufacturer', logo: 'DGS_636582769440805047_HasThumb.jpg', country: ['Mỹ', 'USA'] },
    { name: 'Geotech Science', kind: 'manufacturer', country: ['Đài Loan', 'Taiwan'] },
    { name: 'ACE Instrument', kind: 'manufacturer', country: ['Hàn Quốc', 'Korea'] },
    { name: 'Leica', kind: 'manufacturer', country: ['Thụy Sĩ', 'Switzerland'] },
    { name: 'Tersus GNSS', kind: 'manufacturer' },
    { name: 'Sisgeo', kind: 'manufacturer', country: ['Ý', 'Italy'] },
    { name: 'RST Instruments', kind: 'manufacturer', country: ['Canada', 'Canada'] },
    { name: 'Profound', kind: 'manufacturer', country: ['Hà Lan', 'Netherlands'] },
    { name: 'Cyber-Terra', kind: 'manufacturer' },
    { name: 'Huasi', kind: 'manufacturer' },
    // Partners and clients on the "Đối tác của chúng tôi" wall
    { name: 'EVN', kind: 'partner', logo: 'download-_637805438463062322_HasThumb.png' },
    { name: 'FECON', kind: 'partner', logo: '163220-29_636582768256077284_HasThumb.png' },
    { name: 'IBST – Viện KHCN Xây dựng', kind: 'partner', logo: 'ibs_636582768553154276_HasThumb.jpg' },
    { name: 'ITST', kind: 'partner', logo: '129912586_636582770948971309_HasThumb.jpg' },
    { name: 'CECI', kind: 'partner', logo: 'download-_636582771526414337_HasThumb.jpg' },
    { name: 'T.Y. Lin', kind: 'partner', logo: 'TY-Li_636582774222188526_HasThumb.jpg' },
    { name: 'LTA', kind: 'partner', logo: 'logo-lt_636582774722467140_HasThumb.png' },
    { name: 'Sumitomo', kind: 'partner', logo: 'download-_636582776039192453_HasThumb.png' },
    { name: 'Mitsui', kind: 'partner', logo: 'downloa_637801858040662506_HasThumb.png' },
    { name: 'Tự Lập', kind: 'partner', logo: 'logotula_637805439225592428_HasThumb.png' },
  ]
  const partnerByName = new Map<string, number>()
  for (const seed of partnerSeeds) {
    const logoId = seed.logo ? await media(`${SITE}/pic/AboutUs/${seed.logo}`, seed.name) : null
    const doc = await create({
      collection: 'partners',
      locale: 'vi',
      data: {
        name: seed.name,
        kind: seed.kind,
        logo: logoId,
        isDistributor: Boolean(seed.distributor),
        country: seed.country?.[0],
      },
      ...ctx(),
    })
    if (seed.country) await update({ collection: 'partners', id: doc.id, locale: 'en', data: { country: seed.country[1] }, ...ctx() })
    partnerByName.set(seed.name.split(' – ')[0], doc.id)
  }

  // ---------- Product categories ----------
  console.log('Creating product categories...')
  const categoryBySlug = new Map<string, number>()
  const fixSlug = (slug: string) => slug.replace('thi-ngihem', 'thi-nghiem').replace('dia-ki-thuat', 'dia-ky-thuat')
  for (const [i, group] of content.categories.entries()) {
    const parent = await create({
      collection: 'product-categories',
      locale: 'vi',
      data: { title: group.vi, slug: fixSlug(group.slug), showOnHome: i < 4 },
      ...ctx(),
    })
    await update({ collection: 'product-categories', id: parent.id, locale: 'en', data: { title: group.en }, ...ctx() })
    categoryBySlug.set(group.slug, parent.id)
    for (const child of group.children) {
      const doc = await create({
        collection: 'product-categories',
        locale: 'vi',
        data: { title: child.vi, slug: child.slug, parent: parent.id },
        ...ctx(),
      })
      await update({ collection: 'product-categories', id: doc.id, locale: 'en', data: { title: child.en }, ...ctx() })
      categoryBySlug.set(child.slug, doc.id)
    }
  }

  // ---------- Products ----------
  console.log(`Creating ${content.products.length} products...`)
  const productBySlug = new Map<string, number>()
  const FEATURED = new Set([
    'dau-do-ap-luc-nuoc-lo-rong-vwp-3000-geosense-uk',
    'thiet-bi-do-ung-suat-be-tong-geokon-model-4200',
    'bo-do-chuyen-vi-ngang-inclinometer-hang-geosense-uk',
    'load-cell-dang-day-rung-geosense-uk',
    'dau-do-vet-nut-geosense-uk',
    'bo-luu-tru-xu-ly-du-lieu-datalogger-cr350-hang-campbell-scientific-usa',
    'thiet-bi-do-luong-mua-rainvue20-hang-campbell-scientific',
    'may-dinh-vi-ve-tinh-2-tan-so-gnss-rtk-luka-ultimate-hang-tersus-gnss',
  ])
  for (const product of content.products) {
    const categoryId = categoryBySlug.get(product.category)
    if (!categoryId) continue
    const images = ids(await Promise.all(product.images.map((u) => media(u, product.title))))
    const datasheet = product.datasheet ? await media(product.datasheet, `Datasheet ${product.title}`) : null
    const doc = await create({
      collection: 'products',
      locale: 'vi',
      data: {
        title: product.title,
        slug: product.slug,
        _status: 'published',
        category: categoryId,
        brand: product.brand ? partnerByName.get(product.brand) ?? null : null,
        featured: FEATURED.has(product.slug),
        price: product.price ?? undefined,
        images,
        excerpt: product.excerpt ?? undefined,
        specifications: product.specs.map(([label, value]) => ({ label, value })),
        overview: fromBlocks(product.blocks),
        documents: datasheet ? [{ label: 'Datasheet', file: datasheet }] : [],
      },
      ...ctx(),
    })
    productBySlug.set(product.slug, doc.id)
  }

  // ---------- Services ----------
  console.log('Creating services...')
  const serviceBySlug = new Map<string, number>()
  const serviceEn: Record<string, string> = {
    'cung-cap-lap-dat-he-thong-quan-trac-cong-trinh-cau': 'Bridge monitoring systems: supply and installation',
    'cung-cap-lap-dat-he-thong-thi-nghiem-kiem-dinh-tu-dong': 'Automated testing and load-test systems',
    'cung-cap-lap-dat-he-thong-quan-trac-dia-ky-thuat-moi-truong-tu-dong': 'Automated geotechnical and environmental monitoring',
    'cho-thue-thiet-bi-quan-trac-dia-ki-thuat-moi-truong': 'Geotechnical and environmental equipment rental',
    'cung-cap-lap-dat-thiet-bi-quan-trac-chinh-hang-campbell-scientific-usa': 'Campbell Scientific (USA) equipment: supply and installation',
    'cung-cap-thiet-bi-quan-trac-dap-thuy-dien': 'Hydropower dam monitoring equipment',
    'tu-van-lap-de-cuong-giai-phap-quan-trac': 'Monitoring consulting and programme design',
    'cung-cap-phan-mem-quan-trac': 'Monitoring software',
    'quan-trac-mai-doc-sat-truot': 'Slope and landslide monitoring',
    'cung-cap-lap-dat-thiet-bi-quan-trac-cong-trinh-ham-mo': 'Tunnel and mine monitoring',
    'cung-cap-lap-dat-thiet-bi-quan-trac-tru-dien-gio': 'Wind turbine tower monitoring',
    'cung-cap-lap-dat-thiet-bi-quan-trac-cong-trinh-giao-thong-duong-bo': 'Road infrastructure monitoring',
    'quan-trac-lun-cong-trinh': 'Building settlement monitoring',
    'quan-trac-nghieng-cong-trinh': 'Building tilt monitoring',
    'cung-cap-lap-dat-thiet-bi-quan-trac-dong-dat': 'Earthquake monitoring equipment',
  }
  // Short card descriptions, condensed from each service page
  const serviceSummary: Record<string, [string, string]> = {
    'tu-van-lap-de-cuong-giai-phap-quan-trac': [
      'Khảo sát, lập đề cương và thiết kế phương án quan trắc, chọn thiết bị và ngưỡng cảnh báo cho từng công trình.',
      'Site survey, monitoring programme and system design: instruments, layout and alarm thresholds for each structure.',
    ],
    'cung-cap-lap-dat-he-thong-quan-trac-dia-ky-thuat-moi-truong-tu-dong': [
      'Cung cấp, lắp đặt và cấu hình hệ thống quan trắc tự động: cảm biến, datalogger, truyền dữ liệu và phần mềm.',
      'Supply, installation and configuration of automated monitoring: sensors, dataloggers, telemetry and software.',
    ],
    'cho-thue-thiet-bi-quan-trac-dia-ki-thuat-moi-truong': [
      'Cho thuê thiết bị quan trắc và máy ghi đo cho dự án ngắn hạn, giúp chủ đầu tư tiết kiệm chi phí đầu tư thiết bị.',
      'Monitoring instruments and readouts for short projects, so owners avoid buying equipment they need only briefly.',
    ],
    'cung-cap-thiet-bi-quan-trac-dap-thuy-dien': [
      'Thiết bị và hệ thống giám sát an toàn đập: áp lực nước lỗ rỗng, thấm, chuyển vị, khe nứt và mực nước.',
      'Dam safety monitoring: pore pressure, seepage, displacement, joint movement and water level.',
    ],
    'cung-cap-lap-dat-he-thong-quan-trac-cong-trinh-cau': [
      'Hệ thống quan trắc sức khỏe kết cấu cầu: ứng suất, dao động, chuyển vị và nghiêng, thu thập dữ liệu tự động.',
      'Bridge structural health monitoring: strain, vibration, displacement and tilt with automatic data acquisition.',
    ],
    'cung-cap-lap-dat-thiet-bi-quan-trac-cong-trinh-ham-mo': [
      'Quan trắc hội tụ, biến dạng và ứng suất vỏ hầm, thanh neo, bê tông phun trong thi công và khai thác hầm, mỏ.',
      'Convergence, deformation and lining, rock-bolt and shotcrete stress monitoring for tunnels and mines.',
    ],
  }
  const HOME_SERVICES = Object.keys(serviceSummary)
  const orderedServices = [
    ...HOME_SERVICES.map((slug) => content.services.find((s) => s.slug === slug)!).filter(Boolean),
    ...content.services.filter((s) => !HOME_SERVICES.includes(s.slug)),
  ]
  for (const service of orderedServices) {
    const image = await media(service.image, sentenceCase(service.title))
    const summary = serviceSummary[service.slug]
    const doc = await create({
      collection: 'services',
      locale: 'vi',
      data: {
        title: sentenceCase(service.title),
        slug: service.slug,
        _status: 'published',
        image,
        excerpt: summary?.[0] ?? service.excerpt ?? undefined,
        showOnHome: Boolean(summary),
        content: fromBlocks(service.blocks),
      },
      ...ctx(),
    })
    await update({
      collection: 'services',
      id: doc.id,
      locale: 'en',
      data: { title: serviceEn[service.slug] || sentenceCase(service.title), ...(summary ? { excerpt: summary[1] } : {}) },
      ...ctx(),
    })
    serviceBySlug.set(service.slug, doc.id)
  }

  // ---------- Project categories (the original site's 15 project types) ----------
  console.log('Creating projects...')
  const projectTypes: [string, string, string][] = [
    ['cau', 'Cầu', 'Bridges'],
    ['dap-thuy-dien', 'Đập, thủy điện', 'Dams and hydropower'],
    ['duong', 'Đường, cao tốc', 'Roads and expressways'],
    ['ham', 'Hầm', 'Tunnels'],
    ['tau-dien-ngam', 'Tàu điện ngầm', 'Metro'],
    ['mong-ho-dao', 'Móng, hố đào', 'Foundations and excavations'],
    ['dien-gio', 'Điện gió', 'Wind power'],
    ['on-dinh-mai-doc', 'Ổn định mái dốc', 'Slope stability'],
    ['nha-cao-tang', 'Nhà cao tầng', 'High-rise buildings'],
    ['on-dinh-ke-nen-dap', 'Ổn định kè, nền đắp', 'Embankments'],
    ['duong-sat-cao-toc', 'Đường sắt cao tốc', 'High-speed rail'],
    ['nha-may-nhiet-dien', 'Nhà máy nhiệt điện', 'Thermal power plants'],
    ['do-muc-nuoc-ngam', 'Đo mực nước ngầm', 'Groundwater level'],
    ['thi-nghiem-coc', 'Thí nghiệm cọc', 'Pile testing'],
    ['thi-cong-vai-dia-ky-thuat', 'Vải địa kỹ thuật', 'Geotextile works'],
  ]
  const typeBySlug = new Map<string, number>()
  for (const [slug, vi, en] of projectTypes) {
    const doc = await create({ collection: 'project-categories', locale: 'vi', data: { title: vi, slug }, ...ctx() })
    await update({ collection: 'project-categories', id: doc.id, locale: 'en', data: { title: en }, ...ctx() })
    typeBySlug.set(slug, doc.id)
  }
  const servicesForType: Record<string, string[]> = {
    ham: ['cung-cap-lap-dat-thiet-bi-quan-trac-cong-trinh-ham-mo', 'cung-cap-lap-dat-he-thong-quan-trac-dia-ky-thuat-moi-truong-tu-dong'],
    'dap-thuy-dien': ['cung-cap-thiet-bi-quan-trac-dap-thuy-dien', 'cung-cap-lap-dat-he-thong-quan-trac-dia-ky-thuat-moi-truong-tu-dong'],
    'mong-ho-dao': ['cung-cap-lap-dat-he-thong-quan-trac-dia-ky-thuat-moi-truong-tu-dong', 'tu-van-lap-de-cuong-giai-phap-quan-trac'],
  }
  const projectBySlug = new Map<string, number>()
  const projectOrder = [...content.projects].sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
  for (const [i, project] of projectOrder.entries()) {
    // The site stores the same photo twice (album + inline copy); keep the album versions
    const photos = project.images.filter((u) => !u.includes('/PhotoAlbum/images/'))
    const imageIds = ids(await Promise.all(photos.map((u) => media(u, project.title))))
    const timeline = [project.start && `Bắt đầu: ${project.start}`, project.end && `Hoàn thành: ${project.end}`]
      .filter(Boolean)
      .join(' · ')
    const doc = await create({
      collection: 'projects',
      locale: 'vi',
      data: {
        title: project.title,
        slug: project.slug,
        _status: 'published',
        featured: true,
        category: project.category ? typeBySlug.get(project.category) : undefined,
        coverImage: imageIds[0],
        gallery: imageIds.slice(1),
        location: project.location ?? undefined,
        client: project.client ?? undefined,
        year: project.year ?? undefined,
        excerpt: project.excerpt ?? undefined,
        services: ids((servicesForType[project.category || ''] || []).map((s) => serviceBySlug.get(s) ?? null)),
        content: richText(
          ...(project.description ? [h('h2', 'Mô tả dự án'), p(project.description)] : []),
          ...(timeline ? [p(`Thời gian thực hiện: ${timeline}`)] : []),
          h('h2', 'Chi tiết dự án'),
          ...(fromBlocks(project.blocks)?.root.children || []),
        ),
        publishedAt: new Date(Date.now() - i * 86400000).toISOString(),
      },
      ...ctx(),
    })
    projectBySlug.set(project.slug, doc.id)
  }

  // ---------- Posts ----------
  console.log('Creating news...')
  const postCategories: [string, string, string][] = [
    ['tin-tuc-cong-ty', 'Tin tức công ty', 'Company news'],
    ['tin-tuc-chuyen-nganh', 'Tin tức chuyên ngành', 'Industry news'],
    ['kien-thuc-chuyen-mon', 'Kiến thức chuyên môn', 'Technical knowledge'],
    ['thong-tin-thiet-bi', 'Thông tin thiết bị', 'Product information'],
    ['tuyen-dung', 'Tuyển dụng', 'Careers'],
  ]
  const postCatBySlug = new Map<string, number>()
  for (const [slug, vi, en] of postCategories) {
    const doc = await create({ collection: 'categories', locale: 'vi', data: { title: vi, slug }, ...ctx() })
    await update({ collection: 'categories', id: doc.id, locale: 'en', data: { title: en }, ...ctx() })
    postCatBySlug.set(slug, doc.id)
  }
  const toIso = (d: string | null) => {
    if (!d) return new Date().toISOString()
    const [dd, mm, yyyy] = d.split('/').map(Number)
    return new Date(Date.UTC(yyyy, mm - 1, dd, 3)).toISOString()
  }
  for (const post of content.posts) {
    const image = await media(post.image, post.title)
    await create({
      collection: 'posts',
      locale: 'vi',
      data: {
        title: post.title,
        slug: post.slug,
        _status: 'published',
        publishedAt: toIso(post.date),
        heroImage: image,
        categories: post.category ? [postCatBySlug.get(post.category)] : [],
        meta: { description: post.excerpt ?? undefined, image },
        content: fromBlocks(post.blocks) || richText(p(post.excerpt || post.title)),
      },
      ...ctx(),
    })
  }

  // ---------- Images used on the home and about pages ----------
  const img = (pathname: string, alt: string) => media(`${SITE}${pathname}`, alt)
  const heroImage = await img('/pic/Service/images/4_Th%E1%BB%A7y%20%C4%90i%E1%BB%87n%20Phi%E1%BB%81ng%20C%C3%B4n.jpg', 'Thủy điện Phiềng Côn')
  const solutionImages = {
    geotech: await img('/pic/Service/images/IMG_2330.JPG', 'Lắp đặt thiết bị quan trắc địa kỹ thuật tại công trường'),
    environment: await img('/pic/Service/pic-Servi_638615746349852902_HasThumb.png', 'Hệ thống quan trắc địa kỹ thuật và môi trường tự động'),
    structural: await img('/pic/PhotoAlbum/_639256822126033338_HasThumb.png', 'Lắp đặt thiết bị quan trắc tại thủy điện Sông Lô 5'),
    survey: await img('/pic/Service/images/637765929345610031.jpg', 'Đo hội tụ hầm bằng máy toàn đạc điện tử'),
    logger: await img('/pic/PhotoAlbum/_639256850770055544_HasThumb.png', 'Tủ datalogger Campbell Scientific CR1000 tại thủy điện Đak Mi 4A'),
    software: await img('/pic/Service/images/637765922432469328.jpg', 'Phần mềm hiển thị số liệu quan trắc hầm'),
  }
  const aboutImage = await img('/pic/AboutUs/gioithieu_636655192064831027_HasThumb.jpg', 'Geo Science')

  // ---------- Contact forms (form labels are not localized, so one per language) ----------
  console.log('Creating pages...')
  const quoteForm = async (lang: 'vi' | 'en') => {
    const vi = lang === 'vi'
    const subjects = vi
      ? ['Tư vấn giải pháp quan trắc', 'Báo giá thiết bị', 'Lắp đặt hệ thống quan trắc', 'Thuê thiết bị', 'Phần mềm quan trắc', 'Khác']
      : ['Monitoring solution advice', 'Equipment quotation', 'System installation', 'Equipment rental', 'Monitoring software', 'Other']
    return create({
      collection: 'forms',
      data: {
        title: vi ? 'Yêu cầu tư vấn / báo giá (VI)' : 'Consultation / quote request (EN)',
        submitButtonLabel: vi ? 'Gửi yêu cầu' : 'Send request',
        confirmationType: 'message',
        confirmationMessage: richText(
          h('h3', vi ? 'Đã gửi yêu cầu' : 'Request sent'),
          p(
            vi
              ? 'Cảm ơn bạn đã liên hệ Geo Science. Đội ngũ kỹ thuật sẽ phản hồi trong giờ làm việc.'
              : 'Thank you for contacting Geo Science. Our engineering team will reply during working hours.',
          ),
        ),
        fields: [
          { blockType: 'text', name: 'fullName', label: vi ? 'Họ và tên' : 'Full name', required: true, width: 50 },
          { blockType: 'text', name: 'company', label: vi ? 'Công ty / đơn vị' : 'Company', width: 50 },
          { blockType: 'email', name: 'email', label: 'Email', required: true, width: 50 },
          { blockType: 'text', name: 'phone', label: vi ? 'Số điện thoại' : 'Phone', required: true, width: 50 },
          {
            blockType: 'select',
            name: 'subject',
            label: vi ? 'Nhu cầu' : 'Subject',
            required: true,
            width: 100,
            options: subjects.map((s) => ({ label: s, value: s })),
          },
          {
            blockType: 'textarea',
            name: 'message',
            label: vi ? 'Nội dung (công trình, thông số cần đo, số lượng...)' : 'Message (project, what to measure, quantities...)',
            required: true,
            width: 100,
          },
        ],
      },
      ...ctx(),
    })
  }
  const formVi = await quoteForm('vi')
  const formEn = await quoteForm('en')

  // ---------- Home page ----------
  const link = (label: string, url: string, appearance?: string) => ({
    link: { type: 'custom' as const, url, label, ...(appearance ? { appearance } : {}) },
  })
  const solutions = (vi: boolean) => [
    {
      title: vi ? 'Quan trắc địa kỹ thuật' : 'Geotechnical monitoring',
      text: vi
        ? 'Áp lực nước lỗ rỗng, chuyển vị ngang, lún, nghiêng, ứng suất và vết nứt cho nền móng, hầm, đập và mái dốc.'
        : 'Pore pressure, lateral displacement, settlement, tilt, strain and cracks for foundations, tunnels, dams and slopes.',
      image: solutionImages.geotech,
      url: '/products/category/thiet-bi-quan-trac-dia-ky-thuat',
    },
    {
      title: vi ? 'Quan trắc môi trường' : 'Environmental monitoring',
      text: vi
        ? 'Lượng mưa, gió, thời tiết, chất lượng nước và bức xạ mặt trời, kết nối về hệ thống thu thập dữ liệu.'
        : 'Rainfall, wind, weather, water quality and solar radiation, connected to the data acquisition system.',
      image: solutionImages.environment,
      url: '/products/category/thiet-bi-quan-trac-moi-truong',
    },
    {
      title: vi ? 'Quan trắc kết cấu công trình' : 'Structural health monitoring',
      text: vi
        ? 'Ứng suất, dao động, chuyển vị và nghiêng cho cầu, đập, nhà cao tầng và trụ điện gió.'
        : 'Strain, vibration, displacement and tilt for bridges, dams, high-rise buildings and wind turbine towers.',
      image: solutionImages.structural,
      url: '/services/cung-cap-lap-dat-he-thong-quan-trac-cong-trinh-cau',
    },
    {
      title: vi ? 'Đo đạc và trắc địa' : 'Surveying and measurement',
      text: vi
        ? 'Máy toàn đạc điện tử, GNSS RTK và thủy bình điện tử cho đo hội tụ, lún và chuyển dịch công trình.'
        : 'Total stations, GNSS RTK and digital levels for convergence, settlement and movement surveys.',
      image: solutionImages.survey,
      url: '/products/category/thiet-bi-do-dac',
    },
    {
      title: vi ? 'Thu thập dữ liệu tự động' : 'Automatic data acquisition',
      text: vi
        ? 'Datalogger, bộ dồn kênh và bộ chuyển đổi tín hiệu đọc cảm biến tự động và truyền số liệu từ xa.'
        : 'Dataloggers, multiplexers and signal converters that read sensors automatically and send data remotely.',
      image: solutionImages.logger,
      url: '/products/category/datalogger-readout',
    },
    {
      title: vi ? 'Phần mềm quan trắc' : 'Monitoring software',
      text: vi
        ? 'Phần mềm trên nền web hiển thị, phân tích, cảnh báo và báo cáo số liệu quan trắc.'
        : 'Web-based software to visualise, analyse, alarm on and report monitoring data.',
      image: solutionImages.software,
      url: '/services/cung-cap-phan-mem-quan-trac',
    },
  ]
  const homeLayout = (lang: 'vi' | 'en') => {
    const vi = lang === 'vi'
    return [
      {
        blockType: 'solutions',
        eyebrow: vi ? 'Giải pháp' : 'Solutions',
        title: vi ? 'Giải pháp quan trắc cho mọi giai đoạn công trình' : 'Monitoring solutions for every stage of a project',
        intro: vi
          ? 'Từ cảm biến hiện trường đến hệ thống thu thập dữ liệu và phần mềm, Geo Science cung cấp giải pháp quan trắc đồng bộ.'
          : 'From field sensors to data acquisition and software, Geo Science delivers complete monitoring systems.',
        style: 'image',
        items: solutions(vi),
      },
      {
        blockType: 'productTabs',
        title: vi ? 'Thiết bị quan trắc tiêu biểu' : 'Featured instruments',
        intro: vi
          ? 'Cảm biến, datalogger và thiết bị đo đạc chính hãng từ Geosense, Campbell Scientific, Geokon và các hãng khác.'
          : 'Genuine sensors, dataloggers and survey instruments from Geosense, Campbell Scientific, Geokon and more.',
        seeAllLabel: vi ? 'Xem toàn bộ danh mục' : 'Browse the full catalog',
        featuredFirst: true,
        limit: 8,
      },
      {
        blockType: 'servicesGrid',
        title: vi ? 'Dịch vụ kỹ thuật' : 'Engineering services',
        intro: vi
          ? 'Tư vấn, cung cấp, lắp đặt, cho thuê và vận hành hệ thống quan trắc cho công trình hạ tầng.'
          : 'Consulting, supply, installation, rental and operation of monitoring systems for infrastructure.',
        seeAllLabel: vi ? 'Tất cả dịch vụ' : 'All services',
        limit: 6,
      },
      {
        blockType: 'featuredProjects',
        title: vi ? 'Dự án tiêu biểu' : 'Featured projects',
        intro: vi
          ? 'Hệ thống quan trắc Geo Science đã cung cấp và lắp đặt tại các công trình hầm, thủy điện và hạ tầng.'
          : 'Monitoring systems Geo Science has supplied and installed on tunnels, hydropower plants and infrastructure.',
        seeAllLabel: vi ? 'Tất cả dự án' : 'All projects',
        limit: 6,
      },
      {
        blockType: 'partnersStrip',
        title: vi ? 'Hãng sản xuất và đối tác' : 'Manufacturers and partners',
        intro: vi
          ? 'Nhà phân phối chính thức tại Việt Nam của Geosense (Anh), Campbell Scientific (Mỹ), BeanAir (Đức) và Whiteseis (Mỹ).'
          : 'Official distributor in Vietnam for Geosense (UK), Campbell Scientific (USA), BeanAir (Germany) and Whiteseis (USA).',
        show: 'all',
      },
      {
        blockType: 'latestPosts',
        title: vi ? 'Tin tức và kiến thức' : 'News and knowledge',
        seeAllLabel: vi ? 'Xem tất cả tin' : 'All news',
        limit: 4,
      },
      {
        blockType: 'cta',
        richText: richText(
          h('h2', vi ? 'Bạn đang tìm kiếm giải pháp quan trắc cho công trình?' : 'Looking for a monitoring solution for your project?'),
          p(
            vi
              ? 'Liên hệ với đội ngũ kỹ thuật Geo Science để được tư vấn giải pháp phù hợp với yêu cầu dự án.'
              : 'Talk to the Geo Science engineering team about a solution that fits your project requirements.',
          ),
        ),
        links: [link(vi ? 'Liên hệ ngay' : 'Contact us', '/contact', 'default')],
      },
    ]
  }
  const heroFor = (lang: 'vi' | 'en') => {
    const vi = lang === 'vi'
    return {
      type: 'home' as const,
      media: heroImage,
      showStats: true,
      richText: richText(
        node('heading', [textNode(vi ? 'Giải pháp quan trắc toàn diện cho công trình hiện đại' : 'Complete monitoring solutions for modern infrastructure')], { tag: 'h1' }),
        p(
          vi
            ? 'Geo Science cung cấp thiết bị, công nghệ và giải pháp quan trắc địa kỹ thuật, môi trường và công trình, giúp theo dõi, phân tích và kiểm soát an toàn trong suốt vòng đời dự án.'
            : 'Geo Science supplies the instruments, technology and solutions for geotechnical, environmental and structural monitoring, so you can track, analyse and control safety through the whole life of a project.',
        ),
      ),
      links: [
        link(vi ? 'Khám phá giải pháp' : 'Explore solutions', '/products'),
        link(vi ? 'Liên hệ tư vấn' : 'Talk to an engineer', '/contact'),
      ],
    }
  }
  const home = await create({
    collection: 'pages',
    locale: 'vi',
    data: { title: 'Trang chủ', slug: 'home', _status: 'published', hero: heroFor('vi'), layout: homeLayout('vi') },
    ...ctx(),
  })
  await update({ collection: 'pages', id: home.id, locale: 'en', data: { title: 'Home', hero: heroFor('en'), layout: homeLayout('en') }, ...ctx() })

  // ---------- About page (text from geo-science.com.vn/gioi-thieu.htm) ----------
  const aboutLayout = (lang: 'vi' | 'en') => {
    const vi = lang === 'vi'
    return [
      {
        blockType: 'content',
        columns: [
          {
            size: 'half',
            richText: vi
              ? richText(
                  h('h2', 'Giới thiệu chung'),
                  p('Công ty TNHH Geo Science chuyên cung cấp và lắp đặt hệ thống thiết bị quan trắc đo tự động và thủ công cho các công trình quan trọng như MRT, cầu, hầm, phần ngầm nhà cao tầng.'),
                  p('Chúng tôi tập trung vào tự động hóa, hệ thống tích hợp thiết bị và giám sát từ xa cũng như phát triển phần mềm quản lý cơ sở dữ liệu tương ứng. Phần mềm Geo-Auto cho phép điều khiển từ xa và thiết lập trước chế độ giám sát các cảm biến, đã được áp dụng tại nhiều dự án ở Đài Loan và nước ngoài.'),
                  p('Để tiết kiệm chi phí cho khách hàng, chúng tôi cũng cung cấp dịch vụ cho thuê thiết bị và các phần mềm đi kèm.'),
                )
              : richText(
                  h('h2', 'About Geo Science'),
                  p('Geo Science Co., Ltd. supplies and installs automatic and manual monitoring systems for major structures such as metro lines, bridges, tunnels and the basements of high-rise buildings.'),
                  p('We focus on automation, integrated instrument systems and remote monitoring, together with the database software behind them. Our Geo-Auto software lets engineers control and schedule sensor monitoring remotely and has been used on projects in Taiwan and abroad.'),
                  p('To keep costs down for clients we also rent out equipment and the software that goes with it.'),
                ),
          },
          {
            size: 'half',
            richText: vi
              ? richText(
                  h('h3', 'Tầm nhìn'),
                  p('Trở thành công ty hàng đầu trong lĩnh vực quan trắc địa kỹ thuật và môi trường, trở thành đối tác, người đồng hành đáng tin cậy, mang tới cho đối tác và khách hàng các sản phẩm dịch vụ đồng bộ, tiện ích với chi phí hợp lý, chất lượng dịch vụ cao.'),
                  h('h3', 'Sứ mệnh'),
                  p('Phát triển các giải pháp phần mềm hiện đại nhất, tập trung vào tự động hóa, hệ thống tích hợp thiết bị và điều khiển từ xa cũng như phát triển phần mềm quản lý cơ sở dữ liệu tương ứng.'),
                )
              : richText(
                  h('h3', 'Vision'),
                  p('To be a leading company in geotechnical and environmental monitoring: a trusted partner that gives clients complete, practical products and services at a reasonable cost and with high service quality.'),
                  h('h3', 'Mission'),
                  p('To develop the most advanced software solutions, focused on automation, integrated instrument systems, remote control and the database software behind them.'),
                ),
          },
        ],
      },
      { blockType: 'keyFigures', title: '' },
      {
        blockType: 'timeline',
        title: vi ? 'Lịch sử hình thành' : 'Our history',
        items: vi
          ? [
              { year: '1993', title: 'Thành lập Công ty TNHH Geotech Science Taiwan' },
              { year: '2009', title: 'Thành lập Geoauto tại Singapore', text: 'Geoauto tham gia hàng loạt dự án quan trắc lớn tại Singapore, đặc biệt là các công trình tàu điện ngầm.' },
              { year: '2012', title: 'Thành lập GeoRealtime tại Malaysia', text: 'Chi nhánh của Geotech Science Taiwan, cung cấp, lắp đặt thiết bị cùng dịch vụ quan trắc an toàn công trình và các công trình lân cận.' },
              { year: '2017', title: 'Thành lập Geo Science tại Việt Nam', text: 'Chi nhánh của Geotech Science Taiwan tại Việt Nam, cung cấp và lắp đặt hệ thống quan trắc tự động và thủ công, cho thuê thiết bị và phần mềm.' },
            ]
          : [
              { year: '1993', title: 'Geotech Science Taiwan is founded' },
              { year: '2009', title: 'Geoauto opens in Singapore', text: 'Geoauto works on a series of major monitoring projects in Singapore, especially metro lines.' },
              { year: '2012', title: 'GeoRealtime opens in Malaysia', text: 'A Geotech Science Taiwan branch supplying and installing instruments and monitoring the safety of structures and their surroundings.' },
              { year: '2017', title: 'Geo Science opens in Vietnam', text: 'The Vietnamese branch of Geotech Science Taiwan: automatic and manual monitoring systems, equipment and software rental.' },
            ],
      },
      {
        blockType: 'solutions',
        eyebrow: vi ? 'Giá trị cốt lõi' : 'Core values',
        title: vi ? '“Thành công của bạn là giá trị của chúng tôi”' : '“Your success is our value”',
        style: 'numbered',
        items: vi
          ? [
              { title: 'Chất lượng', text: 'Làm đúng ngay từ đầu và chú ý đến từng chi tiết để đảm bảo chất lượng và giảm thiểu chi phí khắc phục sự cố công trình.' },
              { title: 'Con người', text: 'Truyền cảm hứng và khích lệ mọi nhân viên hoàn thiện bản thân, cả năng lực chuyên môn và giá trị cá nhân.' },
              { title: 'Phát triển bền vững', text: 'Trung thực, minh bạch, giữ uy tín; liên tục cải tiến hệ thống quản lý và áp dụng công nghệ tiên tiến.' },
              { title: 'Mối quan hệ', text: 'Xây dựng quan hệ tích cực, lâu dài với khách hàng, đối tác và nhân viên trên cơ sở tin cậy và tôn trọng lẫn nhau.' },
            ]
          : [
              { title: 'Quality', text: 'Doing it right first time and attending to every detail keeps quality high and repair costs low.' },
              { title: 'People', text: 'We inspire every employee to grow, both in professional skill and in personal values.' },
              { title: 'Sustainable growth', text: 'Honesty, transparency and reliability, with continuous improvement and modern technology.' },
              { title: 'Relationships', text: 'Long-term, positive relationships with clients, partners and staff, built on trust and mutual respect.' },
            ],
      },
      {
        blockType: 'partnersStrip',
        title: vi ? 'Hãng sản xuất và đối tác' : 'Manufacturers and partners',
        intro: vi
          ? 'Geo Science là nhà phân phối chính thức tại Việt Nam của Geosense (Anh) và Campbell Scientific (Mỹ), đồng thời phân phối thiết bị của BeanAir (Đức) và Whiteseis (Mỹ).'
          : 'Geo Science is the official distributor in Vietnam for Geosense (UK) and Campbell Scientific (USA), and also distributes BeanAir (Germany) and Whiteseis (USA).',
        show: 'all',
      },
      {
        blockType: 'cta',
        richText: richText(
          h('h2', vi ? 'Cần tư vấn giải pháp quan trắc?' : 'Need advice on a monitoring solution?'),
          p(vi ? 'Đội ngũ kỹ thuật Geo Science sẵn sàng hỗ trợ từ khảo sát, thiết kế đến lắp đặt và vận hành.' : 'Our engineers can help from survey and design to installation and operation.'),
        ),
        links: [link(vi ? 'Liên hệ ngay' : 'Contact us', '/contact', 'default')],
      },
    ]
  }
  const about = await create({
    collection: 'pages',
    locale: 'vi',
    data: {
      title: 'Giới thiệu',
      slug: 'about',
      _status: 'published',
      hero: { type: 'mediumImpact', media: aboutImage, richText: richText(node('heading', [textNode('Giới thiệu Geo Science')], { tag: 'h1' }), p('Thiết bị quan trắc địa kỹ thuật và môi trường, thành viên của Geotech Science Taiwan.')) },
      layout: aboutLayout('vi'),
    },
    ...ctx(),
  })
  await update({
    collection: 'pages',
    id: about.id,
    locale: 'en',
    data: {
      title: 'About us',
      hero: { type: 'mediumImpact', media: aboutImage, richText: richText(node('heading', [textNode('About Geo Science')], { tag: 'h1' }), p('Geotechnical and environmental monitoring instruments, part of Geotech Science Taiwan.')) },
      layout: aboutLayout('en'),
    },
    ...ctx(),
  })

  // ---------- Contact page ----------
  const contactLayout = (lang: 'vi' | 'en') => [
    {
      blockType: 'contactInfo',
      title: lang === 'vi' ? 'Gửi yêu cầu tư vấn' : 'Send us a request',
      intro:
        lang === 'vi'
          ? 'Cho chúng tôi biết loại công trình và thông số cần đo. Đội ngũ kỹ thuật Geo Science sẽ đề xuất giải pháp và báo giá phù hợp.'
          : 'Tell us about the structure and what needs measuring. Our engineers will propose a suitable solution and quotation.',
      form: lang === 'vi' ? formVi.id : formEn.id,
    },
  ]
  const contact = await create({
    collection: 'pages',
    locale: 'vi',
    data: { title: 'Liên hệ', slug: 'contact', _status: 'published', hero: { type: 'none' }, layout: contactLayout('vi') },
    ...ctx(),
  })
  await update({ collection: 'pages', id: contact.id, locale: 'en', data: { title: 'Contact', hero: { type: 'none' }, layout: contactLayout('en') }, ...ctx() })

  // ---------- Site settings (contact details from geo-science.com.vn) ----------
  console.log('Updating site settings and menus...')
  await payload.updateGlobal({
    slug: 'site-settings',
    locale: 'vi',
    data: {
      companyName: 'Công ty TNHH Geo Science',
      shortName: 'Geo Science',
      slogan: 'Tiên phong trong lĩnh vực quan trắc địa kỹ thuật',
      description:
        'Cung cấp và lắp đặt hệ thống thiết bị quan trắc tự động và thủ công cho các công trình quan trọng như MRT, cầu, hầm, phần ngầm nhà cao tầng.',
      logo,
      logoOnDark: logoFooter,
      hotlines: [
        { label: 'Hotline', number: '0964 759 003' },
        { label: 'Kinh doanh', number: '0985 021 350' },
      ],
      email: 'sales@geo-science.com.vn',
      zaloPhone: '0985021350',
      gmsUrl: 'http://gms.geo-science.com.vn/',
      gmsLabel: 'GMS System',
      offices: [
        {
          name: 'Văn phòng Hà Nội',
          address: 'A3-1902, Tầng 19, Tòa A3 Ecolife Capitol, số 58 Tố Hữu, Phường Đại Mỗ, Thành phố Hà Nội',
          mapUrl:
            'https://www.google.com/maps/place/A3+Ecolife/@20.9933531,105.7844489,17z/data=!3m1!4b1!4m6!3m5!1s0x3135ad006b6b3b0d:0x47c516cc12749eb0!8m2!3d20.9933531!4d105.7870292',
          mapEmbedUrl: 'https://www.google.com/maps?q=20.9933531,105.7870292&z=16&output=embed',
        },
      ],
      workingHours: [
        { days: 'Thứ 2 – Thứ 6', hours: '8:00 – 17:30' },
        { days: 'Thứ 7', hours: '8:00 – 12:00' },
      ],
      socials: [
        { platform: 'facebook', url: 'https://www.facebook.com/quantracdiakithuat/' },
        { platform: 'youtube', url: 'https://www.youtube.com/@CongTyTNHHGeoScience' },
        { platform: 'zalo', url: 'https://zalo.me/0985021350' },
      ],
      stats: [
        { value: '20+', label: 'Năm kinh nghiệm' },
        { value: '100+', label: 'Dự án đã thực hiện' },
        { value: '1993', label: 'Thành lập Geotech Science Taiwan' },
        { value: '4', label: 'Hãng thiết bị phân phối chính thức' },
      ],
      copyright: '© {year} Công ty TNHH Geo Science. Bảo lưu mọi quyền.',
    },
    ...ctx(),
  })
  const settingsVi = await payload.findGlobal({ slug: 'site-settings', locale: 'vi', depth: 0 })
  await payload.updateGlobal({
    slug: 'site-settings',
    locale: 'en',
    data: {
      companyName: 'Geo Science Co., Ltd.',
      slogan: 'Pioneering geotechnical monitoring',
      description:
        'Supply and installation of automatic and manual monitoring systems for major structures such as metro lines, bridges, tunnels and high-rise basements.',
      hotlines: (settingsVi.hotlines || []).map((row, i) => ({ ...row, label: i === 0 ? 'Hotline' : 'Sales' })),
      offices: (settingsVi.offices || []).map((office) => ({
        ...office,
        name: 'Hanoi office',
        address: 'A3-1902, 19th floor, Tower A3 Ecolife Capitol, 58 To Huu, Dai Mo Ward, Hanoi',
      })),
      workingHours: [
        { days: 'Mon – Fri', hours: '8:00 – 17:30' },
        { days: 'Sat', hours: '8:00 – 12:00' },
      ],
      stats: [
        { value: '20+', label: 'Years of experience' },
        { value: '100+', label: 'Projects delivered' },
        { value: '1993', label: 'Geotech Science Taiwan founded' },
        { value: '4', label: 'Brands we officially distribute' },
      ],
      copyright: '© {year} Geo Science Co., Ltd. All rights reserved.',
    },
    ...ctx(),
  })

  const nav = (lang: 'vi' | 'en') => {
    const vi = lang === 'vi'
    return [
      link(vi ? 'Trang chủ' : 'Home', '/'),
      link(vi ? 'Giới thiệu' : 'About', '/about'),
      { ...link(vi ? 'Sản phẩm' : 'Products', '/products'), submenuSource: 'product-categories' },
      { ...link(vi ? 'Dịch vụ' : 'Services', '/services'), submenuSource: 'services' },
      { ...link(vi ? 'Dự án' : 'Projects', '/projects'), submenuSource: 'project-categories' },
      { ...link(vi ? 'Tin tức' : 'News', '/posts'), submenuSource: 'categories' },
      link(vi ? 'Liên hệ' : 'Contact', '/contact'),
    ]
  }
  await payload.updateGlobal({ slug: 'header', locale: 'vi', data: { navItems: nav('vi') } as any, ...ctx() })
  await payload.updateGlobal({ slug: 'header', locale: 'en', data: { navItems: nav('en') } as any, ...ctx() })

  const footer = (lang: 'vi' | 'en') => {
    const vi = lang === 'vi'
    return {
      columns: [
        {
          title: vi ? 'Sản phẩm' : 'Products',
          links: [
            link(vi ? 'Thiết bị quan trắc địa kỹ thuật' : 'Geotechnical instruments', '/products/category/thiet-bi-quan-trac-dia-ky-thuat'),
            link(vi ? 'Thiết bị quan trắc môi trường' : 'Environmental instruments', '/products/category/thiet-bi-quan-trac-moi-truong'),
            link(vi ? 'Thiết bị đo đạc' : 'Surveying instruments', '/products/category/thiet-bi-do-dac'),
            link('Datalogger', '/products/category/datalogger-readout'),
            link(vi ? 'Phần mềm quan trắc' : 'Monitoring software', '/products/category/pham-mem-quan-trac'),
          ],
        },
        {
          title: vi ? 'Dịch vụ' : 'Services',
          links: [
            link(vi ? 'Tư vấn giải pháp quan trắc' : 'Monitoring consulting', '/services/tu-van-lap-de-cuong-giai-phap-quan-trac'),
            link(vi ? 'Quan trắc tự động' : 'Automated monitoring', '/services/cung-cap-lap-dat-he-thong-quan-trac-dia-ky-thuat-moi-truong-tu-dong'),
            link(vi ? 'Quan trắc đập thủy điện' : 'Dam monitoring', '/services/cung-cap-thiet-bi-quan-trac-dap-thuy-dien'),
            link(vi ? 'Cho thuê thiết bị' : 'Equipment rental', '/services/cho-thue-thiet-bi-quan-trac-dia-ki-thuat-moi-truong'),
          ],
        },
        {
          title: vi ? 'Công ty' : 'Company',
          links: [
            link(vi ? 'Giới thiệu' : 'About', '/about'),
            link(vi ? 'Dự án' : 'Projects', '/projects'),
            link(vi ? 'Tin tức' : 'News', '/posts'),
            link(vi ? 'Tuyển dụng' : 'Careers', '/posts/category/tuyen-dung'),
            link(vi ? 'Liên hệ' : 'Contact', '/contact'),
          ],
        },
      ],
      navItems: [],
    }
  }
  await payload.updateGlobal({ slug: 'footer', locale: 'vi', data: footer('vi') as any, ...ctx() })
  await payload.updateGlobal({ slug: 'footer', locale: 'en', data: footer('en') as any, ...ctx() })

  const missing = [...mediaByUrl.entries()].filter(([, id]) => id === null).map(([u]) => u)
  console.log(`Geo Science content loaded: ${productBySlug.size} products, ${projectBySlug.size} projects, ${serviceBySlug.size} services, ${content.posts.length} posts, ${mediaByUrl.size - missing.length} files.`)
  if (missing.length) console.log(`Files that could not be loaded (${missing.length}):\n  ${missing.join('\n  ')}`)
  console.log('Menus and settings are cached by Next.js: delete .next/cache (or restart with a clean .next) to see the new content.')
  process.exit(0)
}

// `payload run` exits once the module has loaded, so await the work at the top level
try {
  await main()
} catch (err) {
  console.error(err)
  process.exit(1)
}
