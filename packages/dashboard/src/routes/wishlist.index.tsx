import { createFileRoute } from '@tanstack/react-router'
import { WishlistPage } from '../pages/wishlist'
export const Route = createFileRoute('/_authenticated/$storeId/wishlist/')({ component: Page })
function Page() {
  const { storeId } = Route.useParams()
  return <WishlistPage storeId={storeId} />
}
