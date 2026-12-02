import { defineDashboardPlugin } from '@spree/dashboard-core'
import type { SVGProps } from 'react'

function HeartIcon({ size = 16, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      {...props}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
    </svg>
  )
}

import en from './locales/en.json'
import zh from './locales/zh-CN.json'

defineDashboardPlugin({
  locales: { en, 'zh-CN': zh },
  nav: [
    {
      key: 'nala-wishlist',
      labelKey: 'admin.nala_wishlist.title',
      path: '/wishlist',
      icon: HeartIcon,
      subject: 'Spree::WishlistPlugin::GuestItem',
      position: 660,
      children: [
        {
          key: 'nala-wishlist.sales',
          labelKey: 'admin.nala_wishlist.activity.sales.title',
          path: '/wishlist/sales',
          subject: 'Spree::WishlistPlugin::ProductDisplay',
          position: 20,
        },
        {
          key: 'nala-wishlist.viewers',
          labelKey: 'admin.nala_wishlist.activity.viewers.title',
          path: '/wishlist/viewers',
          subject: 'Spree::WishlistPlugin::ProductDisplay',
          position: 30,
        },
        {
          key: 'nala-wishlist.rankings',
          labelKey: 'admin.nala_wishlist.rankings',
          path: '/wishlist',
          subject: 'Spree::WishlistPlugin::GuestItem',
          position: 0,
        },
        {
          key: 'nala-wishlist.settings',
          labelKey: 'admin.nala_wishlist.settings.title',
          path: '/wishlist/settings',
          subject: 'Spree::WishlistPlugin::GuestItem',
          position: 10,
        },
      ],
    },
  ],
})
