export interface WishlistRankings {
  data: {
    rank: number
    product_id: string
    name: string
    slug: string
    wishlist_count: number
    customer_count: number
    guest_count: number
  }[]
  meta: {
    page: number
    limit: number
    count: number
    pages: number
    summary: { saves: number; people: number; products: number }
  }
}
export function wishlistParams(page: number, search: string) {
  return {
    page: Math.max(1, Math.trunc(page) || 1),
    limit: 20,
    search: search.trim().slice(0, 200) || undefined,
  }
}

export const WISHLIST_SHARE_PLATFORMS = [
  'facebook',
  'twitter',
  'linkedin',
  'tumblr',
  'reddit',
  'stumbleupon',
  'telegram',
  'whatsapp',
  'pocket',
  'digg',
  'vk',
  'email',
  'link',
] as const
export type WishlistSharePlatform = (typeof WISHLIST_SHARE_PLATFORMS)[number]
export interface WishlistSettings {
  share_platforms: Record<WishlistSharePlatform, boolean>
  updated_at: string | null
}
export function wishlistWriteAllowed(keys: readonly string[]) {
  return keys.includes('write_wishlist')
}
