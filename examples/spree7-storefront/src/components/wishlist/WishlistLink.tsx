"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useOptionalWishlist } from "@/contexts/WishlistContext";

export function WishlistLink({ basePath }: { basePath: string }) {
  const t = useTranslations("header");
  const count = useOptionalWishlist()?.items.length ?? 0;
  return (
    <Button
      asChild
      variant="header"
      size="header-icon"
      className="relative hidden lg:inline-flex"
    >
      <Link
        href={`${basePath}/wishlist`}
        aria-label={`${t("wishlist")} (${count})`}
      >
        <Heart aria-hidden="true" />
        {count > 0 && (
          <span className="absolute top-0 right-0 flex min-w-(--header-counter-size) h-(--header-counter-size) items-center justify-center rounded-full bg-(--header-counter-background) px-1 text-[0.625rem] font-medium leading-none text-(--header-counter-foreground)">
            {count}
          </span>
        )}
      </Link>
    </Button>
  );
}
