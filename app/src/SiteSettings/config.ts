import type { GlobalConfig } from 'payload'

import { revalidateGlobal } from '@/hooks/revalidateGlobal'

export const socialPlatforms = [
  { label: 'Facebook', value: 'facebook' },
  { label: 'Zalo', value: 'zalo' },
  { label: 'YouTube', value: 'youtube' },
  { label: 'TikTok', value: 'tiktok' },
  { label: 'LinkedIn', value: 'linkedin' },
  { label: 'X (Twitter)', value: 'x' },
  { label: 'Instagram', value: 'instagram' },
  { label: 'Skype', value: 'skype' },
  { label: 'Messenger', value: 'messenger' },
] as const

export type SocialPlatform = (typeof socialPlatforms)[number]['value']

/** Company-wide information used by the header top bar, footer, contact page and SEO */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: { vi: 'Thông tin công ty', en: 'Site settings' },
  admin: {
    group: { vi: 'Cài đặt website', en: 'Website settings' },
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: { vi: 'Công ty', en: 'Company' },
          fields: [
            {
              name: 'companyName',
              label: { vi: 'Tên công ty', en: 'Company name' },
              type: 'text',
              localized: true,
              required: true,
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'shortName',
                  label: { vi: 'Tên ngắn / thương hiệu', en: 'Brand name' },
                  type: 'text',
                  admin: { width: '50%' },
                },
                {
                  name: 'taxCode',
                  label: { vi: 'Mã số thuế', en: 'Tax code' },
                  type: 'text',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'slogan',
              label: { vi: 'Khẩu hiệu', en: 'Tagline' },
              type: 'text',
              localized: true,
            },
            {
              name: 'description',
              label: { vi: 'Giới thiệu ngắn (hiện ở footer)', en: 'Short introduction (footer)' },
              type: 'textarea',
              localized: true,
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'logo',
                  label: { vi: 'Logo (nền sáng)', en: 'Logo (light background)' },
                  type: 'upload',
                  relationTo: 'media',
                  admin: { width: '50%' },
                },
                {
                  name: 'logoOnDark',
                  label: { vi: 'Logo (nền tối, dùng cho footer)', en: 'Logo (dark background)' },
                  type: 'upload',
                  relationTo: 'media',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'copyright',
              label: { vi: 'Dòng bản quyền', en: 'Copyright line' },
              type: 'text',
              localized: true,
              admin: {
                description: {
                  vi: 'Dùng {year} để tự điền năm hiện tại, ví dụ: © {year} Công ty ABC',
                  en: 'Use {year} for the current year, e.g. © {year} ABC Co., Ltd.',
                },
              },
            },
          ],
        },
        {
          label: { vi: 'Liên hệ', en: 'Contact' },
          fields: [
            {
              name: 'hotlines',
              label: { vi: 'Hotline', en: 'Hotlines' },
              type: 'array',
              admin: {
                description: {
                  vi: 'Số đầu tiên là hotline chính, hiện trên header và nút gọi',
                  en: 'The first number is the main hotline (header and call button)',
                },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'label',
                      label: { vi: 'Nhãn', en: 'Label' },
                      type: 'text',
                      localized: true,
                      admin: { width: '50%', placeholder: 'Kinh doanh / Kỹ thuật' },
                    },
                    {
                      name: 'number',
                      label: { vi: 'Số điện thoại', en: 'Phone number' },
                      type: 'text',
                      required: true,
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'email',
                  label: { vi: 'Email', en: 'Email' },
                  type: 'email',
                  admin: { width: '50%' },
                },
                {
                  name: 'zaloPhone',
                  label: { vi: 'Số Zalo (nút chat Zalo)', en: 'Zalo number' },
                  type: 'text',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'gmsUrl',
                  label: { vi: 'Link hệ thống GMS', en: 'GMS system link' },
                  type: 'text',
                  admin: {
                    width: '50%',
                    description: {
                      vi: 'Hệ thống giám sát dữ liệu quan trắc bên ngoài. Hiện trên thanh trên cùng và chân trang.',
                      en: 'External monitoring data system. Shown in the top bar and footer.',
                    },
                  },
                },
                {
                  name: 'gmsLabel',
                  label: { vi: 'Tên hiển thị', en: 'Label' },
                  type: 'text',
                  defaultValue: 'GMS System',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'offices',
              label: { vi: 'Văn phòng / địa chỉ', en: 'Offices' },
              type: 'array',
              fields: [
                {
                  name: 'name',
                  label: { vi: 'Tên (Trụ sở chính, Chi nhánh...)', en: 'Name' },
                  type: 'text',
                  localized: true,
                  required: true,
                },
                {
                  name: 'address',
                  label: { vi: 'Địa chỉ', en: 'Address' },
                  type: 'text',
                  localized: true,
                  required: true,
                },
                {
                  name: 'phone',
                  label: { vi: 'Điện thoại', en: 'Phone' },
                  type: 'text',
                },
                {
                  name: 'mapUrl',
                  label: { vi: 'Link Google Maps', en: 'Google Maps link' },
                  type: 'text',
                },
                {
                  name: 'mapEmbedUrl',
                  label: { vi: 'Link nhúng bản đồ (src của iframe)', en: 'Map embed URL (iframe src)' },
                  type: 'text',
                  admin: {
                    description: {
                      vi: 'Google Maps > Chia sẻ > Nhúng bản đồ, chỉ dán phần trong src="..."',
                      en: 'Google Maps > Share > Embed a map, paste only the src="..." value',
                    },
                  },
                },
              ],
            },
            {
              name: 'workingHours',
              label: { vi: 'Giờ làm việc', en: 'Working hours' },
              type: 'array',
              localized: true,
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'days',
                      label: { vi: 'Ngày', en: 'Days' },
                      type: 'text',
                      required: true,
                      admin: { width: '50%', placeholder: 'Thứ 2 – Thứ 6' },
                    },
                    {
                      name: 'hours',
                      label: { vi: 'Giờ', en: 'Hours' },
                      type: 'text',
                      required: true,
                      admin: { width: '50%', placeholder: '8:00 – 17:30' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: { vi: 'Mạng xã hội', en: 'Social' },
          fields: [
            {
              name: 'socials',
              label: { vi: 'Mạng xã hội', en: 'Social links' },
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'platform',
                      label: { vi: 'Nền tảng', en: 'Platform' },
                      type: 'select',
                      options: [...socialPlatforms],
                      required: true,
                      admin: { width: '30%' },
                    },
                    {
                      name: 'url',
                      label: { vi: 'Đường dẫn', en: 'URL' },
                      type: 'text',
                      required: true,
                      admin: { width: '70%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: { vi: 'Số liệu nổi bật', en: 'Key figures' },
          fields: [
            {
              name: 'stats',
              label: { vi: 'Số liệu nổi bật', en: 'Key figures' },
              type: 'array',
              localized: true,
              maxRows: 6,
              admin: {
                description: {
                  vi: 'Ví dụ: 20+ | Năm kinh nghiệm. Dùng ở banner trang chủ và trang giới thiệu.',
                  en: 'E.g. 20+ | Years of experience. Used on the home banner and about page.',
                },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'value',
                      label: { vi: 'Giá trị', en: 'Value' },
                      type: 'text',
                      required: true,
                      admin: { width: '30%', placeholder: '20+' },
                    },
                    {
                      name: 'label',
                      label: { vi: 'Mô tả', en: 'Label' },
                      type: 'text',
                      required: true,
                      admin: { width: '70%', placeholder: 'Năm kinh nghiệm' },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateGlobal('site-settings')],
  },
}
