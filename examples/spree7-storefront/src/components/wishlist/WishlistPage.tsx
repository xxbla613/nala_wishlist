"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { PageHeading } from "@/components/layout/PageHeading";
import { BreadcrumbTrail } from "@/components/navigation/BreadcrumbTrail";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { WishlistRow } from "@/components/wishlist/WishlistRow";
import { WishlistShare } from "@/components/wishlist/WishlistShare";
import { useAuth } from "@/contexts/AuthContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { extractBasePath } from "@/lib/utils/path";
import type { WishlistEntry } from "@/lib/wishlist";

export function WishlistPage({
  sharedItems,
  sharePlatforms = {},
}: {
  sharedItems?: WishlistEntry[];
  sharePlatforms?: Record<string, boolean>;
}) {
  const t = useTranslations("wishlist");
  const navigation = useTranslations("navigation");
  const basePath = extractBasePath(usePathname());
  const { isAuthenticated } = useAuth();
  const wishlist = useWishlist();
  const shared = sharedItems !== undefined;
  const items = sharedItems ?? wishlist.items;
  const loading = !shared && wishlist.loading;
  const error = !shared && wishlist.error;
  const { refresh } = wishlist;
  const title = t(shared ? "sharedTitle" : "title");
  return (
    <>
      <PageHeading
        id="wishlist-page-title"
        title={title}
        breadcrumbs={
          <BreadcrumbTrail
            centered
            label={navigation("breadcrumb")}
            items={[
              { name: navigation("home"), href: basePath },
              { name: title, href: "" },
            ]}
          />
        }
      />
      <section
        aria-labelledby="wishlist-page-title"
        aria-busy={loading || undefined}
        className="py-(--cart-page-padding-y) text-(length:--cart-page-text-size) leading-(--cart-item-text-leading) text-(--cart-page-text)"
      >
        <div className="store-container max-md:px-3.75">
          {shared && <p className="mb-6 text-center">{t("sharedHint")}</p>}
          {loading ? (
            <div
              role="status"
              aria-label={t("loading")}
              className="flex flex-col gap-(--cart-page-row-padding)"
            >
              {[0, 1, 2].map((index) => (
                <div
                  key={index}
                  className="flex items-center gap-(--cart-page-product-gap)"
                >
                  <Skeleton className="size-(--cart-page-image-width) shrink-0" />
                  <div className="flex flex-1 flex-col gap-3">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-1/3" />
                  </div>
                  <Skeleton className="hidden h-12 w-36 md:block" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="flex flex-col items-center gap-5 py-10 text-center"
            >
              <p>{t("loadError")}</p>
              <Button
                variant="modal-outline"
                size="modal"
                onClick={() => void refresh()}
              >
                {t("retry")}
              </Button>
            </div>
          ) : items.length ? (
            <>
              <table className="w-full border-collapse text-left">
                <caption className="sr-only">
                  {t("count", { count: items.length })}
                </caption>
                <thead className="hidden md:table-header-group">
                  <tr className="border-b border-(--cart-page-border)">
                    {!shared && (
                      <th scope="col" className="w-7.5">
                        <span className="sr-only">{t("actions")}</span>
                      </th>
                    )}
                    <th
                      scope="col"
                      colSpan={2}
                      className="py-(--cart-page-header-padding) font-semibold"
                    >
                      {t("product")}
                    </th>
                    <th
                      scope="col"
                      className="w-1/4 py-(--cart-page-header-padding) px-3.5 font-semibold"
                    >
                      {t("price")}
                    </th>
                    <th
                      scope="col"
                      className="w-1/5 py-(--cart-page-header-padding) px-3.5 font-semibold"
                    >
                      {t("stockStatus")}
                    </th>
                    <th
                      scope="col"
                      className="py-(--cart-page-header-padding) text-right"
                    >
                      <span className="sr-only">{t("actions")}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((entry) => (
                    <WishlistRow
                      key={entry.product_id}
                      entry={entry}
                      basePath={basePath}
                      readOnly={shared}
                    />
                  ))}
                </tbody>
              </table>
              <div className="mt-(--cart-page-gap) flex flex-col items-center gap-6 text-center">
                {!shared && (
                  <WishlistShare
                    basePath={basePath}
                    enabledPlatforms={sharePlatforms}
                  />
                )}
                {shared && (
                  <Button asChild variant="modal-outline" size="compact">
                    <Link href={`${basePath}/wishlist`}>{t("myWishlist")}</Link>
                  </Button>
                )}
                {!shared && !isAuthenticated && (
                  <p className="max-w-lg text-sm text-muted-foreground">
                    {t("guestHint")}{" "}
                    <Link
                      className="underline underline-offset-4 hover:text-sale"
                      href={`${basePath}/account?redirect=${encodeURIComponent(`${basePath}/wishlist`)}`}
                    >
                      {t("signIn")}
                    </Link>
                  </p>
                )}
              </div>
            </>
          ) : (
            <div
              role="status"
              className="flex flex-col items-center gap-8 pb-(--cart-page-row-padding) text-center"
            >
              <p>{t(shared ? "sharedEmpty" : "empty")}</p>
              <Button asChild variant="cart-continue" size="cart-continue">
                <Link href={`${basePath}/products`}>{t("returnToShop")}</Link>
              </Button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
