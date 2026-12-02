import { createFileRoute } from '@tanstack/react-router'
import { WishlistDisplaysPage } from '../pages/displays'
export const Route = createFileRoute('/_authenticated/$storeId/wishlist/viewers')({
  component: Page,
})
function Page() {
  const { storeId } = Route.useParams()
  return <WishlistDisplaysPage kind="viewers" storeId={storeId} />
}
