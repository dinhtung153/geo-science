import type { Block } from 'payload'

export const ContactInfo: Block = {
  slug: 'contactInfo',
  interfaceName: 'ContactInfoBlock',
  labels: {
    singular: { vi: 'Thông tin liên hệ + form', en: 'Contact details + form' },
    plural: { vi: 'Thông tin liên hệ + form', en: 'Contact details + form' },
  },
  fields: [
    {
      name: 'title',
      label: { vi: 'Tiêu đề phần form', en: 'Form title' },
      type: 'text',
      defaultValue: 'Gửi yêu cầu cho chúng tôi',
    },
    {
      name: 'intro',
      label: { vi: 'Giới thiệu ngắn', en: 'Intro' },
      type: 'textarea',
    },
    {
      name: 'form',
      label: { vi: 'Form', en: 'Form' },
      type: 'relationship',
      relationTo: 'forms',
      admin: {
        description: {
          vi: 'Địa chỉ, hotline, email, giờ làm việc và bản đồ lấy từ "Thông tin công ty"',
          en: 'Address, hotlines, email, hours and map come from Site settings',
        },
      },
    },
  ],
}
