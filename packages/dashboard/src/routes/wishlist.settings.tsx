import { createFileRoute } from '@tanstack/react-router'
import { WishlistSettingsPage } from '../pages/wishlist-settings'
export const Route = createFileRoute('/_authenticated/$storeId/wishlist/settings')({
  component: Page,
})
function Page() {
  const { storeId } = Route.useParams()
  return <WishlistSettingsPage storeId={storeId} />
}
