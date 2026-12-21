/**
 * Fills an empty database with demo content (Vietnamese + English) so every page has
 * something to show. Company names, brands and images are placeholders: replace them in the admin.
 *
 *   pnpm seed:demo           seeds only if the content collections are empty
 *   pnpm seed:demo:force     deletes ALL pages, posts, products, services, projects, partners,
 *                            categories and media first, then seeds
 */
import config from '@payload-config'
import { getPayload, type CollectionSlug, type Payload } from 'payload'

import { logoImage, productPhoto, sitePhoto } from './demoImages'

const ctx = { context: { disableRevalidate: true } }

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

// ---------- Lexical rich text helpers ----------
const text = (t: string, bold = false) => ({
  type: 'text',
  text: t,
  format: bold ? 1 : 0,
  style: '',
  mode: 'normal',
  detail: 0,
  version: 1,
})
const block = (type: string, children: object[], extra: object = {}) => ({
  type,
  children,
  direction: 'ltr',
  format: '',
  indent: 0,
  version: 1,
  ...extra,
})
const p = (t: string) => block('paragraph', [text(t)], { textFormat: 0, textStyle: '' })
const h = (tag: 'h1' | 'h2' | 'h3', t: string) => block('heading', [text(t)], { tag })
const ul = (items: string[]) =>
  block(
    'list',
    items.map((item, i) => block('listitem', [text(item)], { value: i + 1 })),
    { listType: 'bullet', start: 1, tag: 'ul' },
  )
const richText = (...children: object[]) => ({ root: block('root', children) }) as any

// ---------- Media ----------
const upload = async (payload: Payload, buffer: Buffer, name: string, alt: string, mimetype: string) =>
  payload.create({
    collection: 'media',
    data: { alt },
    file: { data: buffer, mimetype, name, size: buffer.length },
    ...ctx,
  })

const main = async () => {
  const payload = await getPayload({ config })
  // Demo data skips fields that hooks fill in (slug, publishedAt), so keep the call loosely typed
  const create = (args: Record<string, unknown>) => payload.create(args as any) as Promise<any>
  // `payload run` does not forward CLI flags, so --force is passed as SEED_FORCE=1 (pnpm seed:demo:force)
  const force = process.env.SEED_FORCE === '1' || process.argv.includes('--force')

  const counts = await Promise.all(
    contentCollections.map(async (c) => (await payload.count({ collection: c })).totalDocs),
  )
  const existing = counts.reduce((a, b) => a + b, 0)
  if (existing > 0 && !force) {
    console.log(`The database already has ${existing} content documents. Run pnpm seed:demo:force to replace them.`)
    process.exit(1)
  }
  if (force) {
    for (const collection of contentCollections) {
      await payload.delete({ collection, where: {}, ...ctx })
    }
    console.log('Deleted existing content')
  }

  // ---------- Media ----------
  console.log('Creating images...')
  const label = 'Ảnh minh họa'
  const heroImage = await upload(payload, await sitePhoto(label, 1, 2000, 1100), 'demo-hero.jpg', 'Công trình cầu', 'image/jpeg')
  const sitePhotos = await Promise.all(
    Array.from({ length: 11 }, async (_, i) =>
      upload(payload, await sitePhoto(label, i), `demo-site-${i + 1}.jpg`, `Ảnh công trình ${i + 1}`, 'image/jpeg'),
    ),
  )
  const productPhotos = await Promise.all(
    Array.from({ length: 12 }, async (_, i) =>
      upload(payload, await productPhoto(label, i), `demo-product-${i + 1}.png`, `Ảnh sản phẩm ${i + 1}`, 'image/png'),
    ),
  )

  // ---------- Partners ----------
  console.log('Creating partners...')
  const brandNames = ['GEOTEK', 'HYDROSENS', 'TERRALOG', 'STRATA', 'AQUAMETRIC', 'VIBRA']
  const partners = []
  for (const [i, name] of brandNames.entries()) {
    const logo = await upload(payload, await logoImage(name), `demo-logo-${i + 1}.png`, name, 'image/png')
    partners.push(
      await create({
        collection: 'partners',
        locale: 'vi',
        data: { name, logo: logo.id, isDistributor: i < 4, country: ['Anh', 'Mỹ', 'Đức', 'Nhật Bản', 'Hàn Quốc', 'Ý'][i] },
        ...ctx,
      }),
    )
  }

  // ---------- Product categories ----------
  console.log('Creating product categories...')
  const cat = async (vi: string, en: string, extra: Record<string, unknown> = {}) => {
    const doc = await create({ collection: 'product-categories', locale: 'vi', data: { title: vi, ...extra }, ...ctx })
    await payload.update({ collection: 'product-categories', id: doc.id, locale: 'en', data: { title: en }, ...ctx })
    return doc
  }
  const geo = await cat('Thiết bị quan trắc địa kỹ thuật', 'Geotechnical instruments', { showOnHome: true })
  const piezo = await cat('Áp kế (piezometer)', 'Piezometers', { parent: geo.id })
  const incl = await cat('Đo nghiêng (inclinometer)', 'Inclinometers', { parent: geo.id })
  const crack = await cat('Đo nứt, đo biến dạng', 'Crack and strain meters', { parent: geo.id })
  const env = await cat('Thiết bị quan trắc môi trường', 'Environmental instruments', { showOnHome: true })
  const rain = await cat('Đo mưa', 'Rain gauges', { parent: env.id })
  const water = await cat('Chất lượng nước', 'Water quality', { parent: env.id })
  const logger = await cat('Datalogger và bộ đọc', 'Dataloggers and readouts', { showOnHome: true })
  const software = await cat('Phần mềm quan trắc', 'Monitoring software')

  // ---------- Products ----------
  console.log('Creating products...')
  const products = [
    ['Áp kế dây rung đo áp lực nước lỗ rỗng', 'Vibrating wire piezometer', piezo, 0, [['Dải đo', '0,35 – 3 MPa'], ['Độ chính xác', '±0,1% F.S.'], ['Tín hiệu ra', 'Dây rung + nhiệt điện trở'], ['Nhiệt độ làm việc', '-20 °C đến +80 °C']], true],
    ['Áp kế dây rung lắp trong lỗ khoan', 'Borehole piezometer', piezo, 1, [['Dải đo', '0,7 – 2 MPa'], ['Đường kính', '19 mm'], ['Vật liệu', 'Thép không gỉ 316']], false],
    ['Đầu đo nghiêng trong lỗ khoan', 'In-place inclinometer probe', incl, 2, [['Dải đo', '±15°'], ['Độ phân giải', '0,001°'], ['Giao tiếp', 'RS-485 / Modbus']], true],
    ['Bộ đo nghiêng di động kèm tời cáp', 'Portable inclinometer system', incl, 3, [['Chiều dài cáp', '50 – 150 m'], ['Độ lặp lại', '±0,003°'], ['Phần mềm', 'Đi kèm']], false],
    ['Cảm biến đo nứt dây rung', 'Vibrating wire crackmeter', crack, 4, [['Hành trình', '12,5 – 100 mm'], ['Độ chính xác', '±0,1% F.S.']], false],
    ['Cảm biến đo biến dạng gắn mặt', 'Surface strain gauge', crack, 5, [['Dải đo', '3000 µε'], ['Chiều dài đo', '150 mm']], true],
    ['Thiết bị đo mưa kiểu gầu lật', 'Tipping bucket rain gauge', rain, 6, [['Độ phân giải', '0,2 mm'], ['Đường kính miệng', '200 mm'], ['Tín hiệu ra', 'Tiếp điểm khô']], true],
    ['Cảm biến pH và nhiệt độ', 'pH and temperature sensor', water, 7, [['Dải đo pH', '0 – 14'], ['Giao tiếp', 'SDI-12']], false],
    ['Cảm biến oxy hòa tan quang học', 'Optical dissolved oxygen sensor', water, 8, [['Dải đo', '0 – 20 mg/L'], ['Độ chính xác', '±0,1 mg/L']], false],
    ['Datalogger 16 kênh dây rung', '16-channel vibrating wire datalogger', logger, 9, [['Số kênh', '16 (mở rộng tới 256)'], ['Truyền dữ liệu', '4G / LoRa / Ethernet'], ['Nguồn', 'Pin + tấm năng lượng mặt trời']], true],
    ['Bộ đọc cầm tay đa năng', 'Handheld readout', logger, 10, [['Loại cảm biến', 'Dây rung, 4–20 mA, điện áp'], ['Bộ nhớ', '10.000 bản ghi']], false],
    ['Phần mềm giám sát dữ liệu quan trắc trực tuyến', 'Online monitoring data platform', software, 11, [['Triển khai', 'Đám mây hoặc máy chủ riêng'], ['Cảnh báo', 'Email, SMS, Zalo'], ['Báo cáo', 'Tự động theo ngày/tuần']], true],
  ] as const

  const productDocs = []
  for (const [i, [vi, en, category, img, specs, featured]] of products.entries()) {
    const doc = await create({
      collection: 'products',
      locale: 'vi',
      data: {
        title: vi,
        _status: 'published',
        category: category.id,
        brand: partners[i % partners.length].id,
        sku: `DM-${1000 + i * 7}`,
        featured,
        images: [productPhotos[img].id],
        excerpt: `${vi} dùng cho hệ thống quan trắc tự động và thủ công, độ bền cao trong điều kiện công trường.`,
        features: [{ text: 'Ổn định lâu dài, sai số thấp' }, { text: 'Tương thích datalogger phổ biến' }, { text: 'Bảo hành 24 tháng' }],
        specifications: specs.map(([label, value]) => ({ label, value })),
        overview: richText(
          p(`${vi} được thiết kế cho các công trình hạ tầng cần theo dõi liên tục trong nhiều năm.`),
          p('Liên hệ để được tư vấn cấu hình phù hợp với công trình của bạn.'),
        ),
      },
      ...ctx,
    })
    await payload.update({
      collection: 'products',
      id: doc.id,
      locale: 'en',
      data: {
        title: en,
        excerpt: `${en} for automated and manual monitoring systems, built for site conditions.`,
        features: [{ text: 'Long-term stability, low drift' }, { text: 'Works with common dataloggers' }, { text: '24-month warranty' }],
      },
      ...ctx,
    })
    productDocs.push(doc)
  }

  // ---------- Services ----------
  console.log('Creating services...')
  const services = [
    ['Quan trắc cầu', 'Bridge monitoring', 'Theo dõi chuyển vị, ứng suất và dao động của kết cấu cầu trong thi công và khai thác.'],
    ['Quan trắc hầm và công trình ngầm', 'Tunnel and underground monitoring', 'Hội tụ hầm, lún bề mặt và áp lực đất đá quanh vỏ hầm.'],
    ['Quan trắc đập thủy điện, thủy lợi', 'Dam monitoring', 'Áp lực nước lỗ rỗng, thấm và chuyển vị thân đập theo thời gian thực.'],
    ['Quan trắc mái dốc, sạt lở', 'Slope and landslide monitoring', 'Cảnh báo sớm dịch chuyển mái dốc bằng đo nghiêng và đo mưa tự động.'],
    ['Cho thuê thiết bị quan trắc', 'Equipment rental', 'Thiết bị đã hiệu chuẩn, sẵn sàng cho các gói quan trắc ngắn hạn.'],
    ['Tư vấn thiết kế hệ thống quan trắc', 'Monitoring system design', 'Lập phương án, chọn thiết bị và ngưỡng cảnh báo cho từng công trình.'],
  ] as const
  const serviceDocs = []
  for (const [i, [vi, en, excerpt]] of services.entries()) {
    const doc = await create({
      collection: 'services',
      locale: 'vi',
      data: {
        title: vi,
        excerpt,
        _status: 'published',
        showOnHome: true,
        image: sitePhotos[i].id,
        content: richText(h('h2', 'Phạm vi công việc'), ul(['Khảo sát và lập phương án', 'Cung cấp, lắp đặt thiết bị', 'Thu thập, xử lý và báo cáo số liệu'])),
      },
      ...ctx,
    })
    await payload.update({ collection: 'services', id: doc.id, locale: 'en', data: { title: en }, ...ctx })
    serviceDocs.push(doc)
  }

  // ---------- Projects ----------
  console.log('Creating projects...')
  const projectTypes: Record<string, { vi: string; en: string }> = {
    bridge: { vi: 'Cầu', en: 'Bridges' },
    tunnel: { vi: 'Hầm', en: 'Tunnels' },
    dam: { vi: 'Đập thủy điện', en: 'Dams' },
    metro: { vi: 'Đường sắt đô thị', en: 'Metro' },
    building: { vi: 'Nhà cao tầng, hố đào sâu', en: 'High-rise and deep excavation' },
  }
  const typeDocs: Record<string, { id: number }> = {}
  for (const [key, t] of Object.entries(projectTypes)) {
    const doc = await create({ collection: 'project-categories', locale: 'vi', data: { title: t.vi }, ...ctx })
    await payload.update({ collection: 'project-categories', id: doc.id, locale: 'en', data: { title: t.en }, ...ctx })
    typeDocs[key] = doc
  }
  const projects = [
    ['Quan trắc tự động cầu dây văng qua sông (dự án mẫu)', 'bridge', 'Đồng Nai', 2024, 'Ban QLDA giao thông (mẫu)', 6],
    ['Quan trắc hầm đường bộ qua đèo (dự án mẫu)', 'tunnel', 'Hà Tĩnh', 2023, 'Nhà đầu tư BOT (mẫu)', 7],
    ['Quan trắc an toàn đập thủy điện (dự án mẫu)', 'dam', 'Lai Châu', 2023, 'Công ty thủy điện (mẫu)', 8],
    ['Quan trắc tuyến metro đoạn đi ngầm (dự án mẫu)', 'metro', 'TP. Hồ Chí Minh', 2022, 'Ban QLDA đường sắt đô thị (mẫu)', 9],
    ['Quan trắc hố đào sâu tòa nhà văn phòng (dự án mẫu)', 'building', 'Hà Nội', 2022, 'Chủ đầu tư bất động sản (mẫu)', 10],
  ] as const
  for (const [vi, type, location, year, client, img] of projects) {
    await create({
      collection: 'projects',
      locale: 'vi',
      data: {
        title: vi,
        _status: 'published',
        featured: true,
        category: typeDocs[type].id,
        coverImage: sitePhotos[img].id,
        location,
        year,
        client,
        scope: 'Cung cấp, lắp đặt và vận hành hệ thống quan trắc',
        excerpt: 'Hệ thống quan trắc tự động truyền số liệu về trung tâm, cảnh báo khi vượt ngưỡng thiết kế.',
        services: [serviceDocs[0].id, serviceDocs[5].id],
        products: [productDocs[0].id, productDocs[9].id],
        content: richText(p('Mô tả dự án mẫu. Thay bằng nội dung thật trong trang quản trị.')),
      },
      ...ctx,
    })
  }

  // ---------- Posts ----------
  console.log('Creating posts...')
  const postCats = {
    company: await create({ collection: 'categories', locale: 'vi', data: { title: 'Tin công ty' }, ...ctx }),
    knowledge: await create({ collection: 'categories', locale: 'vi', data: { title: 'Kiến thức chuyên môn' }, ...ctx }),
    careers: await create({ collection: 'categories', locale: 'vi', data: { title: 'Tuyển dụng' }, ...ctx }),
  }
  await payload.update({ collection: 'categories', id: postCats.company.id, locale: 'en', data: { title: 'Company news' }, ...ctx })
  await payload.update({ collection: 'categories', id: postCats.knowledge.id, locale: 'en', data: { title: 'Technical notes' }, ...ctx })
  await payload.update({ collection: 'categories', id: postCats.careers.id, locale: 'en', data: { title: 'Careers' }, ...ctx })
  const posts = [
    ['Hoàn thành lắp đặt hệ thống quan trắc tự động cho dự án cầu (tin mẫu)', 'company', 2],
    ['Áp kế dây rung hoạt động như thế nào?', 'knowledge', 3],
    ['Chọn ngưỡng cảnh báo cho quan trắc mái dốc', 'knowledge', 4],
    ['Tuyển kỹ sư lắp đặt thiết bị quan trắc (tin mẫu)', 'careers', 5],
  ] as const
  for (const [i, [title, category, img]] of posts.entries()) {
    await create({
      collection: 'posts',
      locale: 'vi',
      data: {
        title,
        _status: 'published',
        publishedAt: new Date(Date.now() - i * 9 * 86400000).toISOString(),
        heroImage: sitePhotos[img].id,
        categories: [postCats[category].id],
        meta: { description: 'Bài viết mẫu. Thay bằng nội dung thật trong trang quản trị.' },
        content: richText(p('Nội dung bài viết mẫu.')),
      },
      ...ctx,
    })
  }

  // ---------- Home page ----------
  console.log('Creating home page...')
  const homeLayout = (lang: 'vi' | 'en') => {
    const vi = lang === 'vi'
    return [
      {
        blockType: 'servicesGrid' as const,
        title: vi ? 'Lĩnh vực hoạt động' : 'What we do',
        intro: vi
          ? 'Từ khảo sát, thiết kế đến lắp đặt và vận hành hệ thống quan trắc cho công trình hạ tầng.'
          : 'From survey and design to installing and operating monitoring systems for infrastructure.',
        seeAllLabel: vi ? 'Tất cả dịch vụ' : 'All services',
        limit: 6,
      },
      {
        blockType: 'productTabs' as const,
        title: vi ? 'Thiết bị quan trắc' : 'Monitoring instruments',
        intro: vi ? 'Cảm biến, bộ ghi dữ liệu và phần mềm từ các hãng chúng tôi phân phối.' : 'Sensors, dataloggers and software from the brands we distribute.',
        seeAllLabel: vi ? 'Xem tất cả sản phẩm' : 'All products',
        featuredFirst: true,
        limit: 8,
      },
      {
        blockType: 'featuredProjects' as const,
        title: vi ? 'Dự án tiêu biểu' : 'Selected projects',
        intro: vi ? 'Một số công trình đã triển khai hệ thống quan trắc của chúng tôi.' : 'Infrastructure where our monitoring systems are running.',
        seeAllLabel: vi ? 'Tất cả dự án' : 'All projects',
        limit: 5,
      },
      {
        blockType: 'latestPosts' as const,
        title: vi ? 'Tin tức và kiến thức' : 'News and notes',
        seeAllLabel: vi ? 'Xem tất cả tin' : 'All posts',
        limit: 4,
      },
      {
        blockType: 'partnersStrip' as const,
        title: vi ? 'Hãng chúng tôi phân phối' : 'Brands we distribute',
        onlyDistributors: false,
      },
      {
        blockType: 'cta' as const,
        richText: richText(
          h('h2', vi ? 'Cần phương án quan trắc cho công trình?' : 'Planning monitoring for a project?'),
          p(vi ? 'Gửi thông tin công trình, kỹ sư của chúng tôi sẽ đề xuất thiết bị và báo giá trong 2 ngày làm việc.' : 'Send us the project details and our engineers will propose equipment and a quote within two working days.'),
        ),
        links: [
          { link: { type: 'custom' as const, url: '/contact', label: vi ? 'Gửi yêu cầu báo giá' : 'Request a quote', appearance: 'default' as const } },
        ],
      },
    ]
  }
  const heroFor = (lang: 'vi' | 'en') => ({
    type: 'home' as const,
    media: heroImage.id,
    showStats: true,
    richText:
      lang === 'vi'
        ? richText(
            h('h1', 'Số liệu quan trắc chính xác cho công trình an toàn'),
            p('Cung cấp, lắp đặt và vận hành hệ thống quan trắc địa kỹ thuật và môi trường cho cầu, hầm, đập và đường sắt đô thị.'),
          )
        : richText(
            h('h1', 'Accurate monitoring data for safer structures'),
            p('We supply, install and operate geotechnical and environmental monitoring systems for bridges, tunnels, dams and metro lines.'),
          ),
    links: [
      { link: { type: 'custom' as const, url: '/products', label: lang === 'vi' ? 'Xem thiết bị' : 'Browse instruments' } },
      { link: { type: 'custom' as const, url: '/contact', label: lang === 'vi' ? 'Liên hệ tư vấn' : 'Talk to an engineer' } },
    ],
  })
  const home = await create({
    collection: 'pages',
    locale: 'vi',
    data: { title: 'Trang chủ', slug: 'home', _status: 'published', hero: heroFor('vi'), layout: homeLayout('vi') as any },
    ...ctx,
  })
  await payload.update({
    collection: 'pages',
    id: home.id,
    locale: 'en',
    data: { title: 'Home', hero: heroFor('en'), layout: homeLayout('en') as any },
    ...ctx,
  })

  // ---------- Contact forms (one per language, since form labels are not localized) ----------
  console.log('Creating contact forms and inner pages...')
  const quoteForm = async (lang: 'vi' | 'en') => {
    const vi = lang === 'vi'
    return create({
      collection: 'forms',
      data: {
        title: vi ? 'Yêu cầu tư vấn / báo giá (VI)' : 'Quote request (EN)',
        submitButtonLabel: vi ? 'Gửi yêu cầu' : 'Send request',
        confirmationType: 'message',
        confirmationMessage: richText(
          h('h3', vi ? 'Đã gửi yêu cầu' : 'Request sent'),
          p(vi ? 'Cảm ơn bạn. Kỹ sư của chúng tôi sẽ liên hệ lại trong giờ làm việc.' : 'Thank you. One of our engineers will get back to you during working hours.'),
        ),
        fields: [
          { blockType: 'text', name: 'fullName', label: vi ? 'Họ và tên' : 'Full name', required: true, width: 50 },
          { blockType: 'text', name: 'company', label: vi ? 'Công ty' : 'Company', width: 50 },
          { blockType: 'text', name: 'phone', label: vi ? 'Số điện thoại' : 'Phone', required: true, width: 50 },
          { blockType: 'email', name: 'email', label: 'Email', required: true, width: 50 },
          { blockType: 'textarea', name: 'message', label: vi ? 'Nội dung cần tư vấn' : 'How can we help?', required: true },
        ],
      },
      ...ctx,
    })
  }
  const formVi = await quoteForm('vi')
  const formEn = await quoteForm('en')

  // ---------- About page ----------
  const aboutLayout = (lang: 'vi' | 'en') => {
    const vi = lang === 'vi'
    return [
      {
        blockType: 'content',
        columns: [
          {
            size: 'twoThirds',
            richText: richText(
              h('h2', vi ? 'Chúng tôi là ai' : 'Who we are'),
              p(vi
                ? 'Nội dung giới thiệu mẫu. Thay bằng câu chuyện thật của công ty: lĩnh vực, năng lực, đội ngũ và cam kết với khách hàng.'
                : 'Sample introduction. Replace it with the company story: what you do, your capabilities, your team and your commitment to clients.'),
            ),
          },
        ],
      },
      { blockType: 'keyFigures', title: '' },
      {
        blockType: 'timeline',
        title: vi ? 'Quá trình phát triển' : 'Our history',
        items: [
          { year: '2005', title: vi ? 'Thành lập (mốc mẫu)' : 'Founded (sample)', text: vi ? 'Mô tả mốc mẫu.' : 'Sample milestone.' },
          { year: '2012', title: vi ? 'Trở thành nhà phân phối chính thức (mốc mẫu)' : 'Became an official distributor (sample)' },
          { year: '2018', title: vi ? 'Ra mắt dịch vụ quan trắc tự động (mốc mẫu)' : 'Launched automated monitoring (sample)' },
          { year: '2024', title: vi ? 'Mở văn phòng phía Nam (mốc mẫu)' : 'Opened a southern office (sample)' },
        ],
      },
      {
        blockType: 'partnersStrip',
        title: vi ? 'Hãng chúng tôi phân phối' : 'Brands we distribute',
        onlyDistributors: true,
      },
    ]
  }
  const about = await create({
    collection: 'pages',
    locale: 'vi',
    data: { title: 'Giới thiệu', slug: 'about', _status: 'published', hero: { type: 'none' }, layout: aboutLayout('vi') },
    ...ctx,
  })
  await payload.update({
    collection: 'pages',
    id: about.id,
    locale: 'en',
    data: { title: 'About us', hero: { type: 'none' }, layout: aboutLayout('en') as any },
    ...ctx,
  })

  // ---------- Contact page ----------
  const contactLayout = (lang: 'vi' | 'en') => [
    {
      blockType: 'contactInfo',
      title: lang === 'vi' ? 'Gửi yêu cầu cho chúng tôi' : 'Send us a request',
      intro:
        lang === 'vi'
          ? 'Cho chúng tôi biết loại công trình và thông số cần đo, chúng tôi sẽ đề xuất thiết bị và báo giá.'
          : 'Tell us about the structure and what needs measuring, and we will propose equipment and a quote.',
      form: lang === 'vi' ? formVi.id : formEn.id,
    },
  ]
  const contact = await create({
    collection: 'pages',
    locale: 'vi',
    data: { title: 'Liên hệ', slug: 'contact', _status: 'published', hero: { type: 'none' }, layout: contactLayout('vi') },
    ...ctx,
  })
  await payload.update({
    collection: 'pages',
    id: contact.id,
    locale: 'en',
    data: { title: 'Contact', hero: { type: 'none' }, layout: contactLayout('en') as any },
    ...ctx,
  })

  // ---------- Globals ----------
  console.log('Updating site settings and menus...')
  await payload.updateGlobal({
    slug: 'site-settings',
    locale: 'vi',
    data: {
      companyName: 'Công ty TNHH Kỹ thuật Quan trắc DEMO',
      shortName: 'DEMO Monitoring',
      slogan: 'Số liệu chính xác, công trình an toàn',
      description: 'Cung cấp thiết bị và dịch vụ quan trắc địa kỹ thuật, môi trường cho công trình hạ tầng.',
      taxCode: '0100000000',
      hotlines: [{ label: 'Kinh doanh', number: '0900 000 000' }, { label: 'Kỹ thuật', number: '0900 000 001' }],
      email: 'info@example.com',
      zaloPhone: '0900000000',
      offices: [
        {
          name: 'Văn phòng Hà Nội',
          address: 'Số 1 Đường Mẫu, Quận Mẫu, Hà Nội',
          mapUrl: 'https://maps.google.com/?q=Hanoi',
          mapEmbedUrl: 'https://www.google.com/maps?q=Hanoi&output=embed',
        },
      ],
      workingHours: [{ days: 'Thứ 2 – Thứ 6', hours: '8:00 – 17:30' }, { days: 'Thứ 7', hours: '8:00 – 12:00' }],
      socials: [
        { platform: 'facebook', url: 'https://facebook.com' },
        { platform: 'youtube', url: 'https://youtube.com' },
        { platform: 'zalo', url: 'https://zalo.me/0900000000' },
      ],
      stats: [
        { value: '20+', label: 'Năm kinh nghiệm' },
        { value: '150+', label: 'Công trình đã quan trắc' },
        { value: '6', label: 'Hãng thiết bị phân phối' },
        { value: '24/7', label: 'Giám sát dữ liệu từ xa' },
      ],
      copyright: '© {year} Công ty TNHH Kỹ thuật Quan trắc DEMO',
    },
    ...ctx,
  })
  // Offices is a shared (non-localized) array: update the English text on the existing rows
  const settingsVi = await payload.findGlobal({ slug: 'site-settings', locale: 'vi', depth: 0 })
  await payload.updateGlobal({
    slug: 'site-settings',
    locale: 'en',
    data: {
      companyName: 'DEMO Monitoring Engineering Co., Ltd.',
      slogan: 'Accurate data, safer structures',
      description: 'Geotechnical and environmental monitoring instruments and services for infrastructure.',
      offices: (settingsVi.offices || []).map((office) => ({
        ...office,
        name: 'Hanoi office',
        address: '1 Sample Street, Hanoi',
      })),
      workingHours: [{ days: 'Mon – Fri', hours: '8:00 – 17:30' }, { days: 'Sat', hours: '8:00 – 12:00' }],
      stats: [
        { value: '20+', label: 'Years of experience' },
        { value: '150+', label: 'Structures monitored' },
        { value: '6', label: 'Brands distributed' },
        { value: '24/7', label: 'Remote data monitoring' },
      ],
      copyright: '© {year} DEMO Monitoring Engineering Co., Ltd.',
    },
    ...ctx,
  })

  const link = (label: string, url: string) => ({ link: { type: 'custom' as const, url, label } })
  await payload.updateGlobal({
    slug: 'header',
    locale: 'vi',
    data: {
      navItems: [
        link('Trang chủ', '/'),
        link('Giới thiệu', '/about'),
        { ...link('Sản phẩm', '/products'), submenuSource: 'product-categories' },
        { ...link('Dịch vụ', '/services'), submenuSource: 'services' },
        { ...link('Dự án', '/projects'), submenuSource: 'project-categories' },
        { ...link('Tin tức', '/posts'), submenuSource: 'categories' },
        link('Liên hệ', '/contact'),
      ],
    },
    ...ctx,
  })
  await payload.updateGlobal({
    slug: 'header',
    locale: 'en',
    data: {
      navItems: [
        link('Home', '/'),
        link('About', '/about'),
        { ...link('Products', '/products'), submenuSource: 'product-categories' },
        { ...link('Services', '/services'), submenuSource: 'services' },
        { ...link('Projects', '/projects'), submenuSource: 'project-categories' },
        { ...link('News', '/posts'), submenuSource: 'categories' },
        link('Contact', '/contact'),
      ],
    },
    ...ctx,
  })
  await payload.updateGlobal({
    slug: 'footer',
    locale: 'vi',
    data: {
      columns: [
        { title: 'Sản phẩm', links: [link('Thiết bị địa kỹ thuật', '/products/category/thiet-bi-quan-trac-dia-ky-thuat'), link('Thiết bị môi trường', '/products/category/thiet-bi-quan-trac-moi-truong'), link('Datalogger', '/products/category/datalogger-va-bo-doc')] },
        { title: 'Công ty', links: [link('Giới thiệu', '/about'), link('Dự án', '/projects'), link('Tuyển dụng', '/posts/category/tuyen-dung'), link('Liên hệ', '/contact')] },
      ],
      navItems: [link('Chính sách bảo mật', '/privacy')],
    },
    ...ctx,
  })
  await payload.updateGlobal({
    slug: 'footer',
    locale: 'en',
    data: {
      columns: [
        { title: 'Products', links: [link('Geotechnical', '/products/category/thiet-bi-quan-trac-dia-ky-thuat'), link('Environmental', '/products/category/thiet-bi-quan-trac-moi-truong'), link('Dataloggers', '/products/category/datalogger-va-bo-doc')] },
        { title: 'Company', links: [link('About', '/about'), link('Projects', '/projects'), link('Contact', '/contact')] },
      ],
      navItems: [link('Privacy policy', '/privacy')],
    },
    ...ctx,
  })

  console.log('Demo content created.')
  process.exit(0)
}

// `payload run` exits once the module has loaded, so await the work at the top level
try {
  await main()
} catch (err) {
  console.error(err)
  process.exit(1)
}
