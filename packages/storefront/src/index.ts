import type { Product } from '@spree/sdk'

export interface WishlistEntry {
  product_id: string
  variant_id: string
  product: Product
}

export interface WishlistConfig {
  share_platforms: Record<string, boolean>
}

export type WishlistResult =
  | { status: 'ready'; items: WishlistEntry[] }
  | {
      status: 'error'
      error: 'login_required' | 'unavailable' | 'invalid' | 'not_found'
    }

export type WishlistShareResult = { status: 'ready'; token: string } | { status: 'error' }

export function isWishlistShareToken(token: unknown): token is string {
  return typeof token === 'string' && /^[A-Za-z0-9]{32}$/.test(token)
}
