"use client";

import { LoaderCircle, X } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/ui/product-image";
import { useQuickAdd } from "@/contexts/QuickAddContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useFormatMoney } from "@/hooks/useFormatMoney";
import { cn } from "@/lib/utils";
import { strikethroughAmount } from "@/lib/utils/price";
import type { WishlistEntry } from "@/lib/wishlist";

export function WishlistRow({
  entry,
  basePath,
  readOnly = false,
}: {
  entry: WishlistEntry;
  basePath: string;
  readOnly?: boolean;
}) {
  const { product } = entry;
  const t = useTranslations("wishlist");
  const products = useTranslations("products");
  const { pending, toggle } = useWishlist();
  const openQuickAdd = useQuickAdd();
  const money = useFormatMoney();
  const href = `${basePath}/products/${product.slug}`;
  const busy = !readOnly && pending.has(product.id);
  const canAdd = product.purchasable && !!product.price;
  const original = strikethroughAmount(product.price, product.original_price);
  return (
    <tr
      aria-busy={busy || undefined}
      data-updating={busy || undefined}
      className="relative mb-(--cart-page-row-padding) grid grid-cols-[var(--cart-page-image-width)_minmax(0,1fr)] gap-x-(--cart-page-product-gap) gap-y-0 border-b border-(--cart-page-border) pb-(--cart-page-row-padding) transition-opacity duration-(--duration-cart-item-update) data-[updating=true]:opacity-(--cart-item-updating-opacity) motion-reduce:transition-none md:mb-0 md:table-row"
    >
      {!readOnly && (
        <td className="absolute right-0 bottom-(--cart-page-row-padding) md:static md:w-7.5 md:py-3.5 md:pr-0 md:align-middle">
          <Button
            variant="wishlist-remove"
            size="wishlist-remove"
            aria-label={t("remove", { name: product.name })}
            disabled={busy}
            onClick={() => void toggle(product.id)}
          >
            {busy ? (
              <LoaderCircle
                aria-hidden="true"
                className="animate-spin motion-reduce:animate-none"
              />
            ) : (
              <>
                <span aria-hidden="true" className="md:hidden">
                  ×
                </span>
                <X aria-hidden="true" className="hidden md:block" />
              </>
            )}
          </Button>
        </td>
      )}
      <td className="col-start-1 row-span-4 md:w-(--cart-page-image-width) md:py-3.5 md:align-middle">
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden="true"
          className="relative block aspect-(--cart-item-image-ratio) w-18.75 overflow-hidden rounded-(--cart-item-image-radius) bg-muted"
        >
          <ProductImage
            src={product.thumbnail_url}
            alt=""
            fill
            sizes="80px"
            className="object-cover"
          />
        </Link>
      </td>
      <td className="col-start-2 min-w-0 md:w-1/4 md:py-3.5 md:pr-3.5 md:pl-(--cart-page-product-gap) md:align-middle">
        <Link
          href={href}
          className="font-semibold leading-(--cart-item-text-leading) text-(--cart-page-heading) transition-colors hover:text-(--wishlist-sale-color)"
        >
          {product.name}
        </Link>
      </td>
      <td className="col-start-2 md:py-3.5 md:px-3.5 md:align-middle">
        {product.price ? (
          <span className="flex flex-wrap items-baseline gap-x-1.25 text-base leading-[inherit]">
            <span
              className={cn(
                "font-semibold",
                original
                  ? "text-(--wishlist-sale-color)"
                  : "text-(--cart-page-heading)",
              )}
            >
              {money(product.price.amount, product.price.currency, {
                unitPrice: true,
              })}
            </span>
            {original && (
              <del className="text-(--cart-item-secondary-color)">
                {money(original, product.price.currency, { unitPrice: true })}
              </del>
            )}
          </span>
        ) : (
          <span className="text-muted-foreground">{t("unavailable")}</span>
        )}
      </td>
      <td className="col-start-2 md:py-3.5 md:px-3.5 md:align-middle">
        <span
          className={cn(
            canAdd
              ? "text-(--wishlist-in-stock-color)"
              : "text-(--wishlist-sale-color)",
          )}
        >
          {products(canAdd ? "inStock" : "outOfStock")}
        </span>
      </td>
      <td className="col-start-2 mt-2.5 md:mt-0 md:py-3.5 md:pl-3.5 md:text-right md:align-middle">
        <Button
          variant="modal"
          size="compact"
          disabled={!canAdd || busy}
          aria-label={products("quickAddProduct", { name: product.name })}
          aria-haspopup="dialog"
          onClick={(event) =>
            openQuickAdd(product.id, { trigger: event.currentTarget })
          }
        >
          {products("addToCart")}
        </Button>
      </td>
    </tr>
  );
}
