"use client";

import type { ReactElement, ReactNode } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function ProductCardAction({
  children,
  label,
}: {
  children: ReactElement;
  label: ReactNode;
}) {
  return (
    <span
      data-slot="product-card-action"
      className="pointer-events-auto inline-flex transition-[opacity,translate] duration-(--duration-product-card-action) [@media(min-width:64rem)_and_(hover:hover)_and_(pointer:fine)]:pointer-events-none [@media(min-width:64rem)_and_(hover:hover)_and_(pointer:fine)]:motion-safe:translate-x-4 [@media(min-width:64rem)_and_(hover:hover)_and_(pointer:fine)]:opacity-0 group-hover/product-image:pointer-events-auto group-hover/product-image:translate-x-0 group-hover/product-image:opacity-100 focus-within:pointer-events-auto focus-within:translate-x-0 focus-within:opacity-100 motion-reduce:transition-none"
    >
      <TooltipProvider disableHoverableContent>
        <Tooltip>
          <TooltipTrigger asChild>{children}</TooltipTrigger>
          <TooltipContent
            variant="product-card-action"
            side="left"
            className="hidden lg:inline-flex"
          >
            {label}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </span>
  );
}
