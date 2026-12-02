export type DisplayKind = 'sales' | 'viewers'
export interface ProductDisplay {
  product_id: string
  name: string
  slug: string
  virtual_quantity: number
  actual_quantity: number
  display_quantity: number
  enabled: boolean
}
export interface DisplayPage {
  data: ProductDisplay[]
  meta: {
    page: number
    pages: number
    count: number
    all_count: number
    channel_id: string
    channels: { id: string; name: string }[]
    enabled: boolean
  }
}
export interface GenerateDisplays {
  minimum: number
  maximum: number
  target: 'selected' | 'filtered' | 'all'
  product_ids: string[]
  search: string
}
export function validDisplayRange(minimum: number, maximum: number) {
  return (
    Number.isInteger(minimum) &&
    Number.isInteger(maximum) &&
    minimum >= 0 &&
    maximum >= minimum &&
    maximum <= 1_000_000
  )
}
