"use client";

import { Heart, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { ProductCardAction } from "@/components/products/ProductCardAction";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { WishlistHeartIcon } from "@/components/wishlist/WishlistHeartIcon";
import { WishlistLoadingIcon } from "@/components/wishlist/WishlistLoadingIcon";
import { useOptionalWishlist } from "@/contexts/WishlistContext";
import { cn } from "@/lib/utils";

export function WishlistButton({
  productId,
  productName,
  variantId,
  card = false,
  detail = false,
}: {
  productId: string;
  productName: string;
  variantId?: string;
  card?: boolean;
  detail?: boolean;
}) {
  const products = useTranslations("products");
  const t = useTranslations("wishlist");
  const wishlist = useOptionalWishlist();
  const saved =
    wishlist?.items.some((item) => item.product_id === productId) ?? false;
  const busy = wishlist?.pending.has(productId) ?? false;
  const label = saved
    ? t("remove", { name: productName })
    : products("addToWishlist", { name: productName });
  const button = (
    <Button
      type="button"
      variant={
        card ? "product-card-action" : detail ? "pdp-wishlist" : "outline"
      }
      size={card ? "product-card-action" : detail ? "pdp-wishlist" : "default"}
      className={cn(
        "swiper-no-swiping",
        card
          ? "pointer-events-[inherit] disabled:opacity-100"
          : "pointer-events-auto",
        saved && !card && !detail && "text-sale",
      )}
      aria-label={label}
      title={card || detail ? undefined : label}
      aria-pressed={saved}
      aria-busy={busy || undefined}
      aria-disabled={!wishlist || wishlist.loading || busy}
      disabled={!wishlist || wishlist.loading || busy}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void wishlist?.toggle(productId, variantId);
      }}
    >
      {busy && (card || detail) ? (
        <WishlistLoadingIcon />
      ) : busy ? (
        <LoaderCircle
          aria-hidden="true"
          className="animate-spin motion-reduce:animate-none"
        />
      ) : card || detail ? (
        <WishlistHeartIcon />
      ) : (
        <Heart
          aria-hidden="true"
          className={saved ? "fill-current" : undefined}
        />
      )}
      {!card && !detail && <span>{saved ? t("saved") : t("add")}</span>}
    </Button>
  );
  if (detail)
    return (
      <TooltipProvider disableHoverableContent>
        <Tooltip>
          <TooltipTrigger asChild>{button}</TooltipTrigger>
          <TooltipContent
            variant="product-card-action"
            side="top"
            sideOffset={6}
          >
            {saved ? t("removeFromWishlist") : t("add")}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  if (!card) return button;
  return (
    <ProductCardAction label={saved ? t("removeFromWishlist") : t("add")}>
      {button}
    </ProductCardAction>
  );
}
