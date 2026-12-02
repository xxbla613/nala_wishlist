import 'server-only'

import { randomBytes } from 'node:crypto'
import { type RequestOptions, SpreeError } from '@spree/sdk'
import { cookies } from 'next/headers'
import type { ProductActivity } from './activity-types'

import {
  isWishlistShareToken,
  type WishlistConfig,
  type WishlistEntry,
  type WishlistResult,
  type WishlistShareResult,
} from './index'

export interface WishlistRuntime {
  getClient: () => ReturnType<typeof import('@spree/sdk').createClient>
  getAccessToken: () => Promise<string | null | undefined>
  getLocaleOptions: () => Promise<RequestOptions>
  withAuthRefresh: <T>(operation: (auth: RequestOptions) => Promise<T>) => Promise<T>
}
export function createWishlistActions({
  getClient,
  getAccessToken,
  getLocaleOptions,
  withAuthRefresh,
}: WishlistRuntime) {
  const COOKIE = '_spree_wishlist_visitor'

  async function getWishlistConfig(): Promise<WishlistConfig | null> {
    try {
      const response = await getClient().request<{ data: WishlistConfig }>(
        'GET',
        '/wishlist/config',
        await getLocaleOptions(),
      )
      return response.data
    } catch {
      return null
    }
  }

  async function context(createVisitor = false) {
    const jar = await cookies()
    let visitor = jar.get(COOKIE)?.value
    if (!visitor || !/^[0-9a-f]{64}$/.test(visitor)) {
      visitor = undefined
      if (createVisitor) {
        visitor = randomBytes(32).toString('hex')
      }
    }
    if (createVisitor && visitor) {
      jar.set(COOKIE, visitor, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 180 * 24 * 60 * 60,
      })
    }
    const locale = await getLocaleOptions()
    const options = {
      ...locale,
      ...(visitor ? { headers: { 'X-Spree-Wishlist-Token': visitor } } : {}),
    }
    return { options, authenticated: !!(await getAccessToken()), visitor }
  }

  async function run(
    merge: boolean,
    change?: { productId: string; variantId?: string; saved: boolean },
  ): Promise<WishlistResult> {
    if (
      change &&
      (!/^prod_[A-Za-z0-9]+$/.test(change.productId) ||
        (change.variantId !== undefined && !/^variant_[A-Za-z0-9]+$/.test(change.variantId)))
    )
      return { status: 'error', error: 'invalid' }
    try {
      const ctx = await context(change?.saved === true)
      const request = async (auth: RequestOptions = {}): Promise<WishlistResult> => {
        const client = getClient()
        const options = { ...ctx.options, ...auth }
        if (merge && ctx.authenticated && ctx.visitor)
          await client.request('POST', '/wishlist/items/merge', options)
        if (change)
          await client.request(
            change.saved ? 'PATCH' : 'DELETE',
            `/wishlist/items/${change.productId}`,
            {
              ...options,
              ...(change.saved ? { body: { variant_id: change.variantId } } : {}),
            },
          )
        const response = await client.request<{ data: WishlistEntry[] }>(
          'GET',
          '/wishlist/items',
          options,
        )
        return { status: 'ready', items: response.data }
      }
      return ctx.authenticated ? await withAuthRefresh(request) : await request()
    } catch (error) {
      return {
        status: 'error',
        error:
          error instanceof SpreeError && error.status === 401 ? 'login_required' : 'unavailable',
      }
    }
  }

  async function getWishlist(merge = false): Promise<WishlistResult> {
    if (typeof merge !== 'boolean') return { status: 'error', error: 'invalid' }
    return run(merge)
  }

  async function saveWishlistItem(
    productId: string,
    saved: boolean,
    variantId?: string,
  ): Promise<WishlistResult> {
    if (
      typeof productId !== 'string' ||
      typeof saved !== 'boolean' ||
      (variantId !== undefined && typeof variantId !== 'string')
    )
      return { status: 'error', error: 'invalid' }
    return run(false, { productId, saved, variantId })
  }

  async function createWishlistShare(): Promise<WishlistShareResult> {
    try {
      const ctx = await context()
      const request = async (auth: RequestOptions = {}): Promise<WishlistShareResult> => {
        const options = { ...ctx.options, ...auth }
        const client = getClient()
        if (ctx.authenticated && ctx.visitor)
          await client.request('POST', '/wishlist/items/merge', options)
        const { data } = await client.request<{ data: { token: string } }>(
          'POST',
          '/wishlist/shares',
          options,
        )
        return isWishlistShareToken(data.token)
          ? { status: 'ready', token: data.token }
          : { status: 'error' }
      }
      return ctx.authenticated ? await withAuthRefresh(request) : await request()
    } catch {
      return { status: 'error' }
    }
  }

  async function getSharedWishlist(token: string): Promise<WishlistResult> {
    if (!isWishlistShareToken(token)) return { status: 'error', error: 'invalid' }
    try {
      // A share grants read access only. Never forward an owner's visitor cookie or session.
      const response = await getClient().request<{ data: WishlistEntry[] }>(
        'GET',
        `/wishlist/shares/${token}`,
        await getLocaleOptions(),
      )
      return { status: 'ready', items: response.data }
    } catch (error) {
      return {
        status: 'error',
        error: error instanceof SpreeError && error.status === 404 ? 'not_found' : 'unavailable',
      }
    }
  }

  async function getProductActivity(productId: string): Promise<ProductActivity | null> {
    if (typeof productId !== 'string' || !/^prod_[A-Za-z0-9]+$/.test(productId)) return null
    try {
      const jar = await cookies()
      const name = '_spree_product_activity'
      let token = jar.get(name)?.value
      if (!token || !/^[0-9a-f]{64}$/.test(token)) {
        token = randomBytes(32).toString('hex')
        jar.set(name, token, {
          httpOnly: true,
          sameSite: 'lax',
          secure: process.env.NODE_ENV === 'production',
          path: '/',
          maxAge: 86400,
        })
      }
      const options = await getLocaleOptions()
      const request = async (auth: RequestOptions = {}) => {
        const { data } = await getClient().request<{ data: ProductActivity }>(
          'POST',
          '/wishlist/activity',
          {
            ...options,
            ...auth,
            headers: { ...options.headers, ...auth.headers, 'X-Spree-Wishlist-Activity': token },
            body: { product_id: productId },
          },
        )
        return data
      }
      return (await getAccessToken()) ? await withAuthRefresh(request) : await request()
    } catch {
      return null
    }
  }

  return {
    getProductActivity,
    getWishlistConfig,
    getWishlist,
    saveWishlistItem,
    createWishlistShare,
    getSharedWishlist,
  }
}
