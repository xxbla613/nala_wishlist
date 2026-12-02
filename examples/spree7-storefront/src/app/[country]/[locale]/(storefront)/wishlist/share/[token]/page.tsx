import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WishlistPage } from "@/components/wishlist/WishlistPage";
import { getSharedWishlist } from "@/lib/data/wishlist";

export const metadata: Metadata = {
  title: "Shared wishlist",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function Page({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const result = await getSharedWishlist(token);
  if (result.status === "error") {
    if (result.error === "not_found" || result.error === "invalid") notFound();
    throw new Error("Unable to load shared wishlist");
  }
  return <WishlistPage sharedItems={result.items} />;
}
