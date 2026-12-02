export interface ProductActivity {
  product_id: string
  sales: number | null
  viewers: number | null
  heartbeat_seconds: number
}
export type ProductActivityAction = (productId: string) => Promise<ProductActivity | null>
