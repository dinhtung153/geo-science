import { Logout } from '@payloadcms/ui'
import { NavHamburger, NavWrapper } from '@payloadcms/next/client'
import type { Payload, SanitizedPermissions } from 'payload'
import React from 'react'

import { AdminNavClient, type NavSection } from './index.client'

type Lang = 'vi' | 'en'
type Item = { slug: string; global?: boolean; icon: string; label: [string, string]; hint: [string, string] }
type Section = { title: [string, string]; items: Item[]; collapsed?: boolean }

/**
 * Admin sidebar grouped by task, in the order editors usually need it. Each entry has an icon
 * and a one-line hint. Technical collections sit under "Advanced", collapsed by default.
 * Anything not listed here still appears under "Other", so nothing is hidden by accident.
 */
const SECTIONS: Section[] = [
  {
    title: ['Sản phẩm & dự án', 'Products & projects'],
    items: [
      { slug: 'products', icon: 'package', label: ['Sản phẩm', 'Products'], hint: ['Thêm, sửa thiết bị', 'Add and edit instruments'] },
      { slug: 'product-categories', icon: 'folder-tree', label: ['Danh mục sản phẩm', 'Product categories'], hint: ['Nhóm sản phẩm trên menu', 'Groups shown in the menu'] },
      { slug: 'projects', icon: 'hard-hat', label: ['Dự án', 'Projects'], hint: ['Công trình đã thực hiện', 'Completed projects'] },
      { slug: 'project-categories', icon: 'tags', label: ['Loại dự án', 'Project types'], hint: ['Cầu, hầm, thủy điện...', 'Bridges, tunnels, dams...'] },
      { slug: 'services', icon: 'wrench', label: ['Dịch vụ', 'Services'], hint: ['Dịch vụ kỹ thuật', 'Engineering services'] },
      { slug: 'partners', icon: 'handshake', label: ['Hãng & đối tác', 'Brands & partners'], hint: ['Logo hiển thị trên website', 'Logos shown on the site'] },
    ],
  },
  {
    title: ['Tin tức & trang', 'News & pages'],
    items: [
      { slug: 'posts', icon: 'newspaper', label: ['Bài viết', 'Posts'], hint: ['Tin tức, tuyển dụng', 'News and careers'] },
      { slug: 'categories', icon: 'list', label: ['Danh mục tin tức', 'Post categories'], hint: ['Phân loại bài viết', 'How posts are grouped'] },
      { slug: 'pages', icon: 'file-text', label: ['Các trang', 'Pages'], hint: ['Trang chủ, Giới thiệu, Liên hệ', 'Home, About, Contact'] },
    ],
  },
  {
    title: ['Ảnh & tệp', 'Images & files'],
    items: [
      { slug: 'media', icon: 'image', label: ['Thư viện ảnh & tệp', 'Media library'], hint: ['Ảnh, logo, datasheet', 'Photos, logos, datasheets'] },
      { slug: '__folders', icon: 'folder-open', label: ['Duyệt theo thư mục', 'Browse by folder'], hint: ['Xem ảnh theo từng thư mục', 'Files sorted into folders'] },
    ],
  },
  {
    title: ['Khách hàng liên hệ', 'Customer enquiries'],
    items: [
      { slug: 'form-submissions', icon: 'inbox', label: ['Yêu cầu đã nhận', 'Enquiries received'], hint: ['Form khách hàng gửi', 'Sent from the contact form'] },
      { slug: 'forms', icon: 'clipboard-list', label: ['Mẫu form', 'Forms'], hint: ['Các ô trong form liên hệ', 'Fields of the contact form'] },
    ],
  },
  {
    title: ['Cài đặt website', 'Website settings'],
    items: [
      { slug: 'site-settings', global: true, icon: 'building', label: ['Thông tin công ty', 'Company details'], hint: ['Logo, hotline, địa chỉ, số liệu', 'Logo, phone, address, figures'] },
      { slug: 'header', global: true, icon: 'panel-top', label: ['Menu chính', 'Main menu'], hint: ['Các mục trên thanh menu', 'Items in the top menu'] },
      { slug: 'footer', global: true, icon: 'panel-bottom', label: ['Chân trang', 'Footer'], hint: ['Liên kết cuối trang', 'Links at the bottom'] },
    ],
  },
  {
    title: ['Nâng cao', 'Advanced'],
    collapsed: true,
    items: [
      { slug: 'users', icon: 'users', label: ['Tài khoản quản trị', 'Admin users'], hint: ['Ai được đăng nhập', 'Who can sign in'] },
      { slug: 'redirects', icon: 'corner-up-right', label: ['Chuyển hướng', 'Redirects'], hint: ['Đổi đường dẫn cũ sang mới', 'Send old URLs to new ones'] },
      { slug: 'search', icon: 'search', label: ['Chỉ mục tìm kiếm', 'Search index'], hint: ['Tự động cập nhật', 'Updated automatically'] },
    ],
  },
]

type Props = {
  payload: Payload
  permissions?: SanitizedPermissions
  visibleEntities?: { collections: string[]; globals: string[] }
  i18n?: { language?: string }
}

export const AdminNav = async ({ payload, permissions, visibleEntities, i18n }: Props) => {
  const lang: Lang = i18n?.language === 'en' ? 'en' : 'vi'
  const t = (pair: [string, string]) => (lang === 'en' ? pair[1] : pair[0])
  const admin = payload.config.routes.admin
  const visible = {
    collections: new Set(visibleEntities?.collections || []),
    globals: new Set(visibleEntities?.globals || []),
  }
  const canRead = (item: Item) => {
    if (item.slug === '__folders') return visible.collections.has('media') && Boolean(payload.config.folders)
    if (item.global) return visible.globals.has(item.slug) && (!permissions || Boolean(permissions.globals?.[item.slug]?.read))
    return visible.collections.has(item.slug) && (!permissions || Boolean(permissions.collections?.[item.slug]?.read))
  }
  const hrefOf = (item: Item) =>
    item.slug === '__folders'
      ? `${admin}/browse-by-folder`
      : `${admin}/${item.global ? 'globals' : 'collections'}/${item.slug}`

  // New enquiries in the last 7 days, shown as a badge
  let recentEnquiries = 0
  try {
    const { totalDocs } = await payload.count({
      collection: 'form-submissions',
      where: { createdAt: { greater_than: new Date(Date.now() - 7 * 86400000).toISOString() } },
    })
    recentEnquiries = totalDocs
  } catch {
    // no badge if the count fails
  }

  const listed = new Set(SECTIONS.flatMap((s) => s.items.map((i) => i.slug)))
  const sections: NavSection[] = SECTIONS.map((section) => ({
    title: t(section.title),
    collapsed: section.collapsed,
    items: section.items.filter(canRead).map((item) => ({
      href: hrefOf(item),
      icon: item.icon,
      label: t(item.label),
      hint: t(item.hint),
      badge: item.slug === 'form-submissions' && recentEnquiries > 0 ? recentEnquiries : undefined,
    })),
  }))

  // Safety net: anything visible but not listed above
  const others = [
    ...payload.config.collections
      .filter((c) => visible.collections.has(c.slug) && !listed.has(c.slug))
      .map((c) => ({ href: `${admin}/collections/${c.slug}`, label: typeof c.labels?.plural === 'string' ? c.labels.plural : c.slug })),
    ...payload.config.globals
      .filter((g) => visible.globals.has(g.slug) && !listed.has(g.slug))
      .map((g) => ({ href: `${admin}/globals/${g.slug}`, label: typeof g.label === 'string' ? g.label : g.slug })),
  ]
  if (others.length) {
    sections.splice(sections.length - 1, 0, {
      title: lang === 'en' ? 'Other' : 'Khác',
      items: others.map((o) => ({ ...o, icon: 'circle', hint: '' })),
    })
  }

  return (
    <NavWrapper baseClass="nav">
      <nav className="nav__wrap gs-nav">
        <AdminNavClient
          adminRoute={admin}
          labels={{ dashboard: lang === 'en' ? 'Overview' : 'Tổng quan', viewSite: lang === 'en' ? 'View website' : 'Xem website' }}
          sections={sections.filter((s) => s.items.length > 0)}
        />
        <div className="nav__controls">
          <Logout />
        </div>
      </nav>
      <div className="nav__header">
        <div className="nav__header-content">
          <NavHamburger baseClass="nav" />
        </div>
      </div>
    </NavWrapper>
  )
}

export default AdminNav
