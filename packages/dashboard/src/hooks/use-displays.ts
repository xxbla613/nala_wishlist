import { adminClient, useResourceKey, useResourceMutation } from '@spree/dashboard-core'
import { useQuery } from '@tanstack/react-query'
import type {
  DisplayKind,
  DisplayPage,
  GenerateDisplays,
  ProductDisplay,
} from '../schemas/displays'
export function useDisplays(kind: DisplayKind, page: number, search: string, channel: string) {
  return useQuery({
    queryKey: useResourceKey('nala-wishlist-displays', kind, { page, search, channel }),
    refetchInterval: kind === 'viewers' ? 30_000 : 60_000,
    queryFn: () =>
      adminClient.request<DisplayPage>('GET', `/wishlist/displays/${kind}`, {
        params: { page, search: search || undefined, channel_id: channel || undefined },
      }),
  })
}
export function useGenerateDisplays(kind: DisplayKind) {
  return useResourceMutation({
    mutationFn: (body: GenerateDisplays) =>
      adminClient.request<{ data: { affected: number } }>(
        'POST',
        `/wishlist/displays/${kind}/generate`,
        { body },
      ),
    invalidate: [['nala-wishlist-displays']],
  })
}
export function useSaveDisplay(kind: DisplayKind) {
  return useResourceMutation({
    mutationFn: ({
      product_id,
      ...body
    }: Pick<ProductDisplay, 'product_id' | 'virtual_quantity' | 'enabled'>) =>
      adminClient.request('PATCH', `/wishlist/displays/${kind}/${product_id}`, { body }),
    invalidate: [['nala-wishlist-displays']],
  })
}
export function useDisplaySettings(kind: DisplayKind) {
  return useResourceMutation({
    mutationFn: (enabled: boolean) =>
      adminClient.request('PATCH', `/wishlist/displays/${kind}/settings`, { body: { enabled } }),
    invalidate: [['nala-wishlist-displays']],
    showValidationErrors: true,
  })
}
