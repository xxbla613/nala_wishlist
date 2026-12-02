"use client";

import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { ProductShareSuccessIcon } from "@/components/sharing/ShareIcons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  WishlistShareIcon,
  type WishlistSharePlatform,
  wishlistSharePlatforms,
} from "@/components/wishlist/WishlistShareIcons";
import { useWishlist } from "@/contexts/WishlistContext";
import { createWishlistShare } from "@/lib/data/wishlist";
import { wishlistShareHref } from "@/lib/wishlist-share";

export function WishlistShare({
  basePath,
  enabledPlatforms,
}: {
  basePath: string;
  enabledPlatforms: Record<string, boolean>;
}) {
  const t = useTranslations("wishlist");
  const detail = useTranslations("productDetail");
  const common = useTranslations("common");
  const titleId = useId();
  const { items, loading, pending } = useWishlist();
  const [working, setWorking] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<"share" | "copy" | null>(null);
  const [shareUrl, setShareUrl] = useState("");
  const urlRequest = useRef<Promise<string> | null>(null);
  const generation = useRef(0);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activePopup = useRef<Window | null>(null);
  const platforms = wishlistSharePlatforms.filter(
    (platform) => enabledPlatforms[platform.id] === true,
  );

  useEffect(
    () => () => {
      generation.current += 1;
      if (resetTimer.current) clearTimeout(resetTimer.current);
      activePopup.current?.close();
    },
    [],
  );

  function loadUrl() {
    if (!urlRequest.current) {
      urlRequest.current = createWishlistShare()
        .then((result) => {
          if (result.status !== "ready")
            throw new Error("Wishlist share unavailable");
          return new URL(
            `${basePath}/wishlist/share/${result.token}`,
            window.location.origin,
          ).href;
        })
        .catch((reason: unknown) => {
          urlRequest.current = null;
          throw reason;
        });
    }
    return urlRequest.current;
  }

  async function share(platform: WishlistSharePlatform) {
    const session = generation.current;
    setWorking(platform.id);
    setError(null);
    let popup: Window | null = null;
    try {
      // Open within the click event so browsers allow the later async navigation.
      if (platform.id !== "link" && platform.id !== "email") {
        popup = window.open("about:blank", "_blank");
        if (popup) popup.opener = null;
      }
      activePopup.current = popup;
      const url = await loadUrl();
      if (session !== generation.current) {
        popup?.close();
        return;
      }
      setShareUrl(url);
      if (platform.id === "link") {
        let success = false;
        try {
          await navigator.clipboard?.writeText(url);
          success = !!navigator.clipboard?.writeText;
        } catch {
          /* Use selection copying when clipboard access is unavailable. */
        }
        if (session !== generation.current) return;
        if (!success) {
          const input = document.createElement("textarea");
          input.value = url;
          input.className = "sr-only";
          document.body.appendChild(input);
          const previous = document.activeElement;
          input.select();
          try {
            success = document.execCommand("copy");
          } catch {
            success = false;
          }
          input.remove();
          if (previous instanceof HTMLElement)
            previous.focus({ preventScroll: true });
        }
        setCopied(success);
        if (resetTimer.current) clearTimeout(resetTimer.current);
        if (success)
          resetTimer.current = setTimeout(() => setCopied(false), 2000);
        else setError("copy");
      } else {
        const target = wishlistShareHref(platform.id, url, t("title"));
        if (popup) popup.location.replace(target);
        else window.location.assign(target);
      }
    } catch {
      popup?.close();
      if (session === generation.current) setError("share");
    } finally {
      activePopup.current = null;
      if (session === generation.current) setWorking(null);
    }
  }

  if (!platforms.length) return null;

  return (
    <section aria-labelledby={titleId} className="mt-4 w-full text-center">
      <h4
        id={titleId}
        className="mb-[0.7em] font-heading text-(length:--modal-title-size) font-semibold leading-(--modal-title-leading) text-(--modal-foreground)"
      >
        {detail("share")}
      </h4>
      <TooltipProvider>
        <ul className="flex flex-wrap justify-center gap-(--pdp-share-gap)">
          {platforms.map((platform) => {
            const label =
              platform.id === "link"
                ? detail(copied ? "copied" : "copyLink")
                : t("shareOn", { platform: platform.name });
            return (
              <li key={platform.id}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="wishlist-share"
                      size="wishlist-share"
                      aria-label={label}
                      aria-busy={working === platform.id || undefined}
                      disabled={
                        loading ||
                        pending.size > 0 ||
                        !!working ||
                        !items.length
                      }
                      onClick={() => void share(platform)}
                    >
                      {working === platform.id ? (
                        <LoaderCircle
                          className="animate-spin motion-reduce:animate-none"
                          aria-hidden="true"
                        />
                      ) : platform.id === "link" && copied ? (
                        <ProductShareSuccessIcon />
                      ) : (
                        <WishlistShareIcon platform={platform} />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent variant="listing-swatch">
                    {label}
                  </TooltipContent>
                </Tooltip>
              </li>
            );
          })}
        </ul>
      </TooltipProvider>
      <p role="status" className="sr-only">
        {working ? common("loading") : copied ? detail("copied") : ""}
      </p>
      {error && (
        <div className="mx-auto mt-4 flex max-w-lg flex-col gap-3 text-left">
          <p role="alert">
            {error === "copy" ? detail("copyLinkFailed") : t("shareError")}
          </p>
          {error === "copy" && (
            <Input
              variant="product-share"
              aria-label={t("shareUrl")}
              value={shareUrl}
              readOnly
              onFocus={(event) => event.currentTarget.select()}
            />
          )}
        </div>
      )}
    </section>
  );
}
