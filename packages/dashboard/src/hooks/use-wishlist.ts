import {
  adminClient,
  usePermissions,
  useResourceKey,
  useResourceMutation,
} from '@spree/dashboard-core'
import { useQuery } from '@tanstack/react-query'
import {
  type WishlistRankings,
  type WishlistSettings,
  wishlistParams,
  wishlistWriteAllowed,
} from '../schemas/wishlist'

export function useWishlistRankings(page: number, search: string) {
  const params = wishlistParams(page, search)
  return useQuery({
    queryKey: useResourceKey('spree-wishlist', 'rankings', params),
    queryFn: () => adminClient.request<WishlistRankings>('GET', '/wishlist/rankings', { params }),
    refetchInterval: 30_000,
  })
}

export function useWishlistAccess() {
  const { permissionKeys } = usePermissions()
  return { canWrite: wishlistWriteAllowed(permissionKeys) }
}
export function useWishlistSettings() {
  return useQuery({
    queryKey: useResourceKey('spree-wishlist', 'settings'),
    queryFn: () => adminClient.request<{ data: WishlistSettings }>('GET', '/wishlist/settings'),
  })
}
export function useSaveWishlistSettings() {
  return useResourceMutation({
    mutationFn: (body: Pick<WishlistSettings, 'share_platforms'>) =>
      adminClient.request<{ data: WishlistSettings }>('PATCH', '/wishlist/settings', { body }),
    invalidate: [['spree-wishlist', 'settings']],
  })
}
