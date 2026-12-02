"use server";
import { createWishlistActions } from "nala-wishlist-storefront/server";
import {
  getAccessToken,
  getClient,
  getLocaleOptions,
  withAuthRefresh,
} from "@/lib/spree";

const actions = createWishlistActions({
  getClient,
  getAccessToken,
  getLocaleOptions,
  withAuthRefresh,
});
export async function getWishlistConfig() {
  return actions.getWishlistConfig();
}
export async function getWishlist(merge = false) {
  return actions.getWishlist(merge);
}
export async function saveWishlistItem(
  productId: string,
  saved: boolean,
  variantId?: string,
) {
  return actions.saveWishlistItem(productId, saved, variantId);
}
export async function createWishlistShare() {
  return actions.createWishlistShare();
}
export async function getSharedWishlist(token: string) {
  return actions.getSharedWishlist(token);
}

export async function getProductActivity(productId: string) {
  return actions.getProductActivity(productId);
}
