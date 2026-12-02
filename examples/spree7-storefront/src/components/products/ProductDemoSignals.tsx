"use client";
import { Eye } from "lucide-react";
import {
  ProductActivityProvider,
  useProductActivity,
} from "nala-wishlist-storefront/activity";
import Image from "next/image";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { ProductService } from "@/lib/cms/product-services";
import { getProductActivity } from "@/lib/data/wishlist";
import { ProductServices } from "./ProductServices";
export function ProductActivity({
  productId,
  contextKey,
  children,
}: {
  productId: string;
  contextKey: string;
  children: ReactNode;
}) {
  return (
    <ProductActivityProvider
      productId={productId}
      contextKey={contextKey}
      load={getProductActivity}
    >
      {children}
    </ProductActivityProvider>
  );
}
export function ProductSoldSignal() {
  const t = useTranslations("productDetail");
  const activity = useProductActivity();
  if (!activity?.sales) return null;
  return (
    <span
      data-product-signal="sales"
      className="inline-flex items-center gap-(--pdp-sold-gap) text-(length:--pdp-sold-font-size) font-normal leading-[normal] text-(--pdp-sold-color)"
    >
      <Image
        src="/icons/product-services/sold-fire.svg"
        width={13}
        height={15}
        alt=""
        className="h-(--pdp-sold-icon-height) w-(--pdp-sold-icon-width) shrink-0"
      />
      {t("sold", {
        count: activity.sales,
        hours: 24,
      })}
    </span>
  );
}

export function ProductDemoSignals({
  services,
}: {
  services?: ProductService[];
  saleEndsAt?: string | null;
}) {
  const t = useTranslations("productDetail");
  const activity = useProductActivity();
  return (
    <div className="my-(--pdp-services-margin) flex flex-col gap-(--pdp-services-margin)">
      {services?.length ? <ProductServices items={services} /> : null}
      {activity?.viewers ? (
        <p className="flex items-center gap-2">
          <span className="rounded-sm bg-(--pdp-heading) px-1.5 py-1 text-background">
            <Eye className="size-4" aria-hidden="true" />
          </span>
          <span>
            <strong className="font-semibold text-(--pdp-heading)">
              {activity.viewers}
            </strong>{" "}
            {t("viewing")}
          </span>
        </p>
      ) : null}
    </div>
  );
}
