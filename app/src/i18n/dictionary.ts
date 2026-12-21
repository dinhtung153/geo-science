import type { Locale } from './config'

/** Fixed UI strings that are not managed in the CMS */
export const dictionary = {
  vi: {
    posts: 'Tin tức',
    postsPage: 'Tin tức - Trang',
    search: 'Tìm kiếm',
    searchPlaceholder: 'Nhập từ khóa...',
    noResults: 'Không tìm thấy kết quả.',
    notFound: 'Không tìm thấy trang này.',
    goHome: 'Về trang chủ',
    showing: 'Hiển thị',
    of: 'trên',
    noPosts: 'Không có kết quả',
  },
  en: {
    posts: 'News',
    postsPage: 'News - Page',
    search: 'Search',
    searchPlaceholder: 'Search...',
    noResults: 'No results found.',
    notFound: 'This page could not be found.',
    goHome: 'Go home',
    showing: 'Showing',
    of: 'of',
    noPosts: 'Search produced no results',
  },
} satisfies Record<Locale, Record<string, string>>

export const getDictionary = (locale: Locale) => dictionary[locale]
