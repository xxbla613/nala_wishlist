import type { Metadata } from "next";
import { WishlistPage } from "@/components/wishlist/WishlistPage";
import { getWishlistConfig } from "@/lib/data/wishlist";

export const metadata: Metadata = {
  title: "Wishlist",
  robots: { index: false, follow: false },
};
export default async function Page() {
  const config = await getWishlistConfig();
  return <WishlistPage sharePlatforms={config?.share_platforms ?? {}} />;
}
