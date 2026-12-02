import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type * as React from "react";

import { cn } from "@/lib/utils";

const carouselArrowStyles =
  "rounded-full border-0 bg-(--carousel-arrow-background) text-(--carousel-arrow-foreground) hover:bg-(--carousel-arrow-foreground) hover:text-(--carousel-arrow-background) focus-visible:bg-(--carousel-arrow-foreground) focus-visible:text-(--carousel-arrow-background)";

const cartActionStyles =
  "rounded-(--cart-action-radius) border-(--cart-action-background) font-semibold tracking-(--cart-action-tracking) no-underline transition-colors duration-(--duration-cart-action) ease-(--ease-cart-action) motion-reduce:transition-none";

const cartItemActionStyles =
  "rounded-none border-0 bg-transparent text-(--cart-item-secondary-color) hover:bg-transparent hover:text-(--cart-item-title-color)";

const searchResultsHoverMotionStyles =
  "duration-(--duration-search) ease-(--ease-search-results-button) hover:-translate-y-(--search-results-button-hover-offset) motion-reduce:hover:translate-y-0 motion-reduce:transition-none";

const listingChipStyles =
  "rounded-(--listing-chip-radius) border-0 font-normal leading-normal transition-colors duration-(--duration-listing-chip) ease-(--ease-listing-chip) hover:bg-(--listing-chip-hover-background) hover:text-(--listing-chip-hover-foreground) motion-reduce:transition-none";

const modalButtonStyles =
  "rounded-(--modal-control-radius) border-(--modal-button-background) bg-(--modal-button-background) text-(--modal-button-foreground) font-semibold tracking-(--modal-button-tracking) duration-(--duration-modal) hover:border-(--modal-button-hover) hover:bg-(--modal-button-hover)";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap cursor-pointer transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--duration-control) outline-none select-none focus-visible:border-ring focus-visible:focus-ring disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        "account-avatar":
          "rounded-full border-0 bg-muted p-0 text-foreground hover:bg-muted focus-visible:border-ring",
        "account-menu-toggle":
          "rounded-none border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus-visible:border-primary focus-visible:-outline-offset-4 focus-visible:outline-primary-foreground motion-reduce:transition-none",
        "account-order-filter":
          "rounded-none border-0 border-b-2 border-transparent bg-transparent font-normal text-muted-foreground no-underline hover:bg-transparent hover:text-foreground aria-[current=page]:border-foreground aria-[current=page]:text-foreground duration-(--duration-header-submenu) ease-(--ease-header-submenu) motion-reduce:transition-none",
        "account-menu":
          "justify-start rounded-lg border-0 bg-transparent font-normal text-foreground hover:bg-muted aria-[current]:bg-muted",
        "mobile-bottom-nav":
          "flex-col rounded-none border-0 bg-transparent font-heading font-semibold text-(length:--mobile-bottom-nav-label-size) leading-(--mobile-bottom-nav-label-leading) text-(--mobile-bottom-nav-foreground) no-underline hover:bg-transparent hover:text-(--mobile-bottom-nav-foreground) [&_svg:not([class*='size-'])]:size-(--mobile-bottom-nav-icon-size) [&_svg[data-icon=wishlist]]:w-(--mobile-bottom-nav-wishlist-width) motion-reduce:transition-none",
        "footer-subscribe":
          "rounded-(--footer-control-radius) border-(--footer-button-background) bg-(--footer-button-background) font-semibold tracking-(--modal-button-tracking) text-(--footer-button-foreground) hover:bg-(--footer-button-background) duration-(--duration-header-submenu) motion-reduce:transition-none",
        "footer-social":
          "rounded-full border-(--footer-border) bg-transparent text-(--footer-foreground) hover:border-(--footer-foreground) hover:bg-transparent focus-visible:border-(--footer-foreground) duration-(--duration-header-submenu) motion-reduce:transition-none",
        "form-select":
          "justify-between rounded-(--form-select-radius) border-(--form-select-border) bg-background font-normal text-(--form-select-text) hover:bg-background focus:border-(--form-select-focus-border) data-[state=open]:border-(--form-select-focus-border)",
        "listing-page":
          "rounded-full border-(--listing-border) bg-(--background) font-normal text-(--listing-text-color) leading-none hover:border-(--listing-pagination-active-background) hover:bg-(--listing-pagination-active-background) hover:text-(--listing-pagination-active-foreground) aria-[current=page]:border-(--listing-pagination-active-background) aria-[current=page]:bg-(--listing-pagination-active-background) aria-[current=page]:text-(--listing-pagination-active-foreground)",
        "mobile-menu-item":
          "justify-start rounded-none border-0 bg-transparent text-(--mobile-menu-text) font-normal no-underline hover:bg-transparent hover:text-(--mobile-menu-heading) data-[top-level=true]:font-heading data-[top-level=true]:font-semibold data-[top-level=true]:text-(--mobile-menu-heading) [&_svg]:stroke-[1.5]",
        "mobile-menu-caret":
          "justify-end rounded-none border-0 bg-transparent text-(--mobile-menu-heading) hover:bg-transparent [&_svg]:stroke-[1.5]",
        "mobile-menu-back":
          "justify-start rounded-none border-0 bg-(--mobile-menu-back-background) text-(--mobile-menu-heading) font-normal hover:bg-(--mobile-menu-back-background)",
        "mobile-menu-close":
          "rounded-none border-0 bg-transparent text-(--mobile-menu-header-foreground) hover:bg-transparent data-[submenu=true]:text-(--mobile-menu-heading) [&_svg]:transition-transform [&_svg]:duration-(--duration-close-button) [&_svg]:ease-(--ease-close-button) motion-safe:hover:[&_svg]:scale-(--close-button-hover-scale)",
        "listing-chip": [
          listingChipStyles,
          "bg-(--listing-chip-background) text-(--listing-chip-foreground)",
        ],
        "listing-chip-clear": [
          listingChipStyles,
          "bg-(--listing-chip-active-background) text-(--listing-chip-hover-foreground)",
        ],
        "listing-control":
          "rounded-none border-0 bg-transparent text-(--listing-heading-color) font-normal hover:bg-transparent hover:text-(--listing-heading-color) hover:opacity-70",
        "listing-filter":
          "rounded-(--listing-filter-button-radius) border-(--listing-filter-button-background) bg-(--listing-filter-button-background) font-medium leading-[normal] text-(--listing-filter-button-foreground) transition-colors duration-(--duration-listing-filter-button) ease-(--ease-listing-filter-button) hover:border-(--listing-filter-button-hover-background) hover:bg-(--listing-filter-button-hover-background) motion-reduce:transition-none",
        "pdp-gallery-arrow": [
          carouselArrowStyles,
          "transition-[opacity,background-color,color] duration-(--duration-pdp) ease-(--ease-pdp) md:pointer-events-none md:opacity-0 md:group-hover/gallery:pointer-events-auto md:group-hover/gallery:opacity-100 md:group-focus-within/gallery:pointer-events-auto md:group-focus-within/gallery:opacity-100 motion-reduce:transition-none",
        ],
        "pdp-tool":
          "rounded-none border-0 bg-transparent font-normal text-(--pdp-text) hover:bg-transparent hover:text-(--pdp-heading)",
        "pdp-wishlist":
          "rounded-full border-(--pdp-border) bg-transparent text-(--pdp-heading) hover:border-(--pdp-wishlist-hover-background) hover:bg-(--pdp-wishlist-hover-background) hover:text-(--pdp-wishlist-hover-foreground) aria-pressed:border-(--pdp-wishlist-hover-background) aria-pressed:bg-(--pdp-wishlist-hover-background) aria-pressed:text-(--pdp-wishlist-hover-foreground) duration-(--duration-pdp-wishlist) ease-(--ease-pdp-wishlist) motion-reduce:transition-none",
        "product-share-copy":
          "rounded-full border-0 bg-(--pdp-share-copy-background) text-(--pdp-share-copy-foreground) hover:bg-(--pdp-share-copy-hover-background) hover:text-(--pdp-share-copy-foreground)",
        "product-share-social":
          "rounded-full border-(--modal-foreground) bg-transparent text-(--modal-foreground) hover:border-(--modal-foreground) hover:bg-transparent hover:text-(--modal-foreground)",
        "wishlist-share":
          "rounded-(--cart-action-radius) border-(--modal-control-border) bg-transparent text-(--modal-foreground) hover:border-(--modal-foreground) hover:bg-transparent hover:text-(--modal-foreground)",
        "carousel-arrow": carouselArrowStyles,
        "video-play":
          "rounded-none border-0 bg-transparent text-(--product-video-play-foreground) hover:bg-transparent [&_svg]:fill-current",
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        topbar: "text-inherit",
        "quick-add": [
          "rounded-(--quick-add-radius) border-0 bg-(--quick-add-background) text-(--quick-add-foreground) [&_svg]:opacity-(--quick-add-icon-opacity)",
          searchResultsHoverMotionStyles,
        ],
        "product-card-action":
          "rounded-full border-0 bg-(--product-card-action-background) text-(--product-card-action-foreground) shadow-(--product-card-action-shadow) aria-pressed:bg-(--product-card-action-selected-background) aria-pressed:text-(--product-card-action-hover-foreground) aria-busy:opacity-100 hover:bg-(--product-card-action-hover-background) hover:text-(--product-card-action-hover-foreground) focus-visible:bg-(--product-card-action-hover-background) focus-visible:text-(--product-card-action-hover-foreground) duration-(--duration-product-card-action) motion-reduce:transition-none",
        "cart-checkout": [
          cartActionStyles,
          "bg-(--cart-action-background) text-(--cart-action-foreground)",
        ],
        "cart-continue": [
          cartActionStyles,
          "bg-(--cart-action-background) text-(--cart-action-foreground) hover:border-(--cart-action-outline-hover) hover:bg-(--cart-action-outline-hover) focus-visible:border-(--cart-action-outline-hover) focus-visible:bg-(--cart-action-outline-hover)",
        ],
        "cart-view": [
          cartActionStyles,
          "bg-(--cart-action-outline-background) text-(--cart-action-background) hover:border-(--cart-action-outline-hover) hover:bg-(--cart-action-outline-hover) hover:text-(--cart-action-foreground) focus-visible:border-(--cart-action-outline-hover) focus-visible:bg-(--cart-action-outline-hover) focus-visible:text-(--cart-action-foreground)",
        ],
        "cart-item-remove": cartItemActionStyles,
        "wishlist-remove": [
          cartItemActionStyles,
          "rounded-full text-(--cart-page-text) shadow-(--product-card-action-shadow) md:rounded-none md:text-(--cart-item-title-color) md:shadow-none",
        ],
        "cart-item-edit": cartItemActionStyles,
        "cart-item-quantity":
          "rounded-none border-0 bg-transparent text-(--cart-item-title-color) hover:bg-transparent disabled:opacity-30 [&_svg]:box-content [&_svg]:rounded-full [&_svg]:p-(--cart-item-quantity-icon-padding) active:[&_svg]:bg-(--cart-item-quantity-pressed-background) focus-visible:[&_svg]:bg-(--cart-item-quantity-pressed-background)",
        modal: modalButtonStyles,
        "checkout-apply": [modalButtonStyles, "disabled:opacity-100"],
        "modal-outline":
          "rounded-(--modal-control-radius) border-(--modal-foreground) bg-transparent text-(--modal-foreground) font-semibold tracking-(--modal-button-tracking) duration-(--duration-modal) hover:border-(--modal-button-background) hover:bg-(--modal-button-background) hover:text-(--modal-button-foreground)",
        "modal-link":
          "rounded-none border-0 bg-transparent p-0 font-normal text-(--modal-text) no-underline hover:text-sale hover:no-underline",
        "quick-add-details":
          "rounded-none border-0 bg-transparent text-(--quick-add-details-foreground) font-heading font-semibold hover:text-(--quick-add-details-hover-foreground) hover:no-underline focus-visible:text-(--quick-add-details-hover-foreground)",
        "quick-add-quantity":
          "rounded-full border-0 bg-transparent text-(--modal-foreground) hover:bg-transparent disabled:opacity-30",
        "quick-add-buy-now":
          "rounded-(--modal-control-radius) border-(--quick-add-buy-now-background) bg-(--quick-add-buy-now-background) text-(--quick-add-buy-now-foreground) font-semibold tracking-(--modal-button-tracking) duration-(--duration-modal) disabled:opacity-(--quick-add-buy-now-disabled-opacity)",
        close:
          "rounded-(--close-button-radius) border-0 bg-(--close-button-background) text-(--close-button-foreground) opacity-(--close-button-opacity) transition-[color,opacity] duration-(--duration-close-button) ease-(--ease-close-button) hover:text-(--close-button-hover-foreground) hover:opacity-(--close-button-hover-opacity) focus-visible:text-(--close-button-hover-foreground) focus-visible:opacity-(--close-button-hover-opacity) [&_svg]:transition-transform [&_svg]:duration-(--duration-close-button) [&_svg]:ease-(--ease-close-button) motion-safe:hover:[&_svg]:scale-(--close-button-hover-scale) motion-safe:focus-visible:[&_svg]:scale-(--close-button-hover-scale) motion-reduce:transition-none motion-reduce:[&_svg]:transition-none",
        "search-submit":
          "rounded-full border-0 bg-transparent text-(--search-foreground) hover:bg-transparent",
        "search-keyword":
          "rounded-full border-(--search-keyword-border) bg-transparent text-(--search-foreground) font-normal no-underline hover:bg-(--search-keyword-hover) hover:no-underline",
        "search-results": [
          "rounded-full border-(--search-results-button-background) bg-(--search-results-button-background) text-(--search-results-button-foreground) font-semibold tracking-(--search-results-button-tracking) hover:border-(--search-results-button-hover) hover:bg-(--search-results-button-hover) hover:shadow-search-results",
          searchResultsHoverMotionStyles,
        ],
        "social-gallery":
          "pointer-events-none relative rounded-full border-0 bg-(--social-gallery-button-background) text-(--social-gallery-button-foreground) shadow-header-sticky opacity-0 scale-80 transition-[opacity,transform,scale] duration-(--duration-social-gallery-hover) ease-(--ease-social-gallery) group-hover/social-item:scale-100 group-hover/social-item:opacity-100 group-focus-within/social-item:scale-100 group-focus-within/social-item:opacity-100 motion-reduce:scale-100 motion-reduce:transition-none",
        header:
          "text-foreground hover:text-sale focus-visible:text-sale bg-transparent hover:bg-transparent",
        hero: "rounded-full bg-(--hero-button-background) text-(--hero-button-foreground) font-semibold hover:-translate-y-0.5 motion-reduce:translate-y-0",
        "hero-arrow": [
          carouselArrowStyles,
          "pointer-events-none opacity-0 transition-[opacity,translate,background-color,color] duration-(--duration-hero-arrow) ease-(--ease-hero-arrow) group-hover/hero:pointer-events-auto group-hover/hero:translate-x-0 group-hover/hero:opacity-100 group-focus-within/hero:pointer-events-auto group-focus-within/hero:translate-x-0 group-focus-within/hero:opacity-100 motion-reduce:translate-x-0 motion-reduce:transition-none",
        ],
        "hero-dot":
          "rounded-full bg-transparent text-(--hero-pagination-color) opacity-(--hero-pagination-inactive-opacity) aria-[current=true]:opacity-100 md:aria-[current=true]:border-current",
        "category-arrow": [
          carouselArrowStyles,
          "pointer-events-none opacity-0 group-hover/categories:pointer-events-auto group-hover/categories:opacity-100 group-focus-within/categories:pointer-events-auto group-focus-within/categories:opacity-100 disabled:opacity-0",
        ],
        "category-dot":
          "rounded-full bg-transparent text-foreground opacity-40 aria-[current=true]:opacity-100 md:aria-[current=true]:border-current",
        "product-rail-arrow": [
          carouselArrowStyles,
          "pointer-events-none opacity-0 group-hover/product-rail:pointer-events-auto group-hover/product-rail:opacity-100 group-focus-within/product-rail:pointer-events-auto group-focus-within/product-rail:opacity-100 disabled:opacity-0 motion-reduce:transition-none",
        ],
        "product-rail-dot":
          "rounded-full bg-transparent text-foreground opacity-40 aria-[current=true]:opacity-100 md:aria-[current=true]:border-current",
        banner:
          "rounded-full border-0 bg-(--banner-button-background) text-(--banner-button-foreground) text-(length:--banner-button-size) font-semibold whitespace-normal text-center transition-transform duration-(--duration-banner-image) ease-(--ease-store) hover:-translate-y-(--banner-button-hover-offset) group-focus-visible/banner:-translate-y-(--banner-button-hover-offset) motion-reduce:translate-y-0 motion-reduce:transition-none",
        "banner-arrow": [
          carouselArrowStyles,
          "pointer-events-none opacity-0 group-hover/banners:pointer-events-auto group-hover/banners:opacity-100 group-focus-within/banners:pointer-events-auto group-focus-within/banners:opacity-100 disabled:opacity-0 motion-reduce:transition-none",
        ],
        "testimonial-arrow": [
          carouselArrowStyles,
          "pointer-events-none opacity-0 group-hover/testimonials:pointer-events-auto group-hover/testimonials:opacity-100 group-focus-within/testimonials:pointer-events-auto group-focus-within/testimonials:opacity-100 disabled:opacity-0 motion-reduce:transition-none",
        ],
        "banner-dot":
          "rounded-full bg-transparent text-foreground opacity-40 aria-[current=true]:opacity-100 md:aria-[current=true]:border-current",
        "banner-link":
          "banner-link-underline relative rounded-none border-0 bg-transparent font-heading text-foreground text-(length:--banner-three-button-size) leading-none font-semibold before:pointer-events-none before:absolute before:inset-x-0 before:bottom-0 before:h-(--banner-link-underline-thickness) before:origin-left before:bg-current before:content-['']",
        "banner-one":
          "rounded-full border-(--banner-button-background) bg-(--banner-button-background) text-(--banner-button-foreground) text-(length:--banner-one-button-size) leading-tight font-semibold whitespace-normal text-center duration-(--duration-banner-image) hover:-translate-y-(--banner-button-hover-offset) motion-reduce:hover:translate-y-0 motion-reduce:transition-none",
        "banner-one-outline":
          "rounded-full border-(--banner-one-foreground) bg-transparent text-(--banner-one-foreground) text-(length:--banner-one-button-size) leading-tight font-semibold whitespace-normal text-center duration-(--duration-banner-image) hover:-translate-y-(--banner-button-hover-offset) hover:bg-(--banner-button-background) hover:text-(--banner-button-foreground) focus-visible:border-(--banner-button-background) focus-visible:bg-(--banner-button-background) focus-visible:text-(--banner-button-foreground) motion-reduce:hover:translate-y-0 motion-reduce:transition-none",
        "menu-promo":
          "rounded-(--header-promo-button-radius) border-background bg-background text-foreground font-semibold leading-[1.2]",
        "topbar-arrow":
          "text-inherit opacity-60 hover:opacity-100 focus-visible:opacity-100",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive focus-visible:focus-ring dark:bg-destructive/20 dark:hover:bg-destructive/30",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        "pdp-wishlist":
          "size-(--modal-control-height) p-1.25 [&_svg:not([class*='size-'])]:size-3.5",
        "pdp-cart":
          "h-(--modal-control-height) min-w-0 px-3 text-(length:--modal-font-size) sm:px-(--modal-control-padding-x)",
        "account-menu-toggle":
          "size-(--account-sidebar-toggle-size) p-0 [&_svg:not([class*='size-'])]:size-(--account-sidebar-toggle-icon-size)",
        "account-order-filter":
          "h-auto min-h-11 px-0 py-2 text-(length:--modal-font-size) leading-(--modal-leading)",
        "account-order-details":
          "h-(--account-orders-button-height) px-(--modal-control-padding-x) text-(length:--modal-font-size)",
        "account-menu":
          "h-auto min-h-9 w-full gap-3.5 px-2.5 py-2 text-sm leading-5 whitespace-normal [&_svg:not([class*='size-'])]:size-4",
        "mobile-bottom-nav":
          "h-(--mobile-bottom-nav-row-height) w-full gap-(--mobile-bottom-nav-label-gap) p-0",
        "footer-subscribe":
          "h-(--footer-control-height) px-(--footer-button-padding-x) text-(length:--footer-text-size)",
        "footer-social":
          "size-(--footer-social-size) p-(--footer-social-padding)",
        "form-select":
          "h-(--form-select-height) gap-3 px-(--form-select-padding-x) py-2.5 text-(length:--form-select-font-size) [&_svg:not([class*='size-'])]:size-(--form-select-icon-size)",
        "listing-page":
          "size-(--listing-pagination-size) p-0 text-(length:--listing-text-size) [&_svg:not([class*='size-'])]:size-(--listing-pagination-icon-size)",
        "mobile-menu-item":
          "h-auto min-h-(--mobile-menu-row-height) gap-2.5 px-0 py-2.5 text-(length:--mobile-menu-font-size) leading-(--mobile-menu-leading) whitespace-normal text-left [&_svg:not([class*='size-'])]:size-(--mobile-menu-icon-size)",
        "mobile-menu-caret":
          "h-auto min-h-(--mobile-menu-row-height) w-(--mobile-menu-caret-width) shrink-0 p-0 [&_svg:not([class*='size-'])]:size-(--mobile-menu-caret-size)",
        "mobile-menu-back":
          "h-(--mobile-menu-row-height) w-full gap-(--mobile-menu-back-gap) px-(--mobile-menu-padding-x) py-0 text-(length:--mobile-menu-font-size) leading-(--mobile-menu-leading) [&_svg:not([class*='size-'])]:size-(--mobile-menu-caret-size)",
        "mobile-menu-close":
          "h-(--mobile-menu-row-height) w-(--mobile-menu-close-width) p-0 [&_svg:not([class*='size-'])]:size-(--mobile-menu-close-icon-size)",
        "listing-chip":
          "h-(--listing-chip-height) max-w-full gap-(--listing-chip-gap) px-(--listing-chip-padding-x) py-(--listing-chip-padding-y) text-(length:--listing-text-size) [&_svg:not([class*='size-'])]:size-(--listing-chip-icon-size)",
        "listing-control":
          "h-(--listing-control-size) px-0 text-(length:--listing-text-size) [&_svg:not([class*='size-'])]:size-4",
        "listing-filter":
          "h-auto min-h-(--listing-filter-button-height) gap-(--listing-filter-button-gap) px-(--listing-filter-button-padding-x) py-(--listing-filter-button-padding-y) text-(length:--listing-text-size) [&_svg:not([class*='size-'])]:w-(--listing-filter-button-icon-width) [&_svg:not([class*='size-'])]:h-(--listing-filter-button-icon-height)",
        "cart-item-remove":
          "size-(--cart-item-remove-size) justify-end p-0 [&_svg:not([class*='size-'])]:size-(--cart-item-remove-icon-size)",
        "wishlist-remove":
          "size-8 justify-center p-0 text-xl font-normal leading-none md:size-(--cart-item-remove-size) md:justify-start [&_svg:not([class*='size-'])]:size-(--cart-item-remove-icon-size)",
        "cart-item-edit":
          "size-(--cart-item-edit-size) justify-end p-0 [&_svg:not([class*='size-'])]:size-(--cart-item-edit-icon-size)",
        "cart-item-quantity":
          "h-full w-(--cart-item-quantity-button-width) shrink-0 p-0 [&_svg:not([class*='size-'])]:size-(--cart-item-quantity-icon-size)",
        "pdp-gallery-arrow":
          "size-(--pdp-gallery-arrow-size) p-0 [&_svg:not([class*='size-'])]:size-(--pdp-gallery-icon-size)",
        "pdp-tool":
          "h-auto gap-2 p-0 text-(length:--pdp-text-size) leading-(--pdp-leading) [&_svg:not([class*='size-'])]:size-4",
        "product-share-copy":
          "size-(--modal-control-height) p-0 [&_svg:not([class*='size-'])]:h-auto [&_svg:not([class*='size-'])]:w-auto",
        "product-share-social":
          "size-(--pdp-share-social-size) p-0 [&_svg:not([class*='size-'])]:size-(--pdp-share-social-icon-size)",
        "wishlist-share":
          "size-(--pdp-share-social-size) p-0 [&_svg:not([class*='size-'])]:size-3.5",
        "carousel-arrow": "size-12 [&_svg:not([class*='size-'])]:size-5",
        "video-play":
          "size-(--product-video-play-size) p-0 [&_svg:not([class*='size-'])]:size-(--product-video-play-icon-size)",
        default:
          "h-11 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-8 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-sm has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-13 gap-1.5 px-6 has-data-[icon=inline-end]:pr-6 has-data-[icon=inline-start]:pl-6 text-base rounded-lg",
        icon: "size-8",
        "quick-add":
          "size-(--quick-add-size) p-(--quick-add-padding) [&_svg:not([class*='size-'])]:size-(--quick-add-icon-size)",
        compact:
          "h-8.75 gap-1.5 px-5 py-1.75 text-(length:--cart-item-options-size) leading-(--modal-button-leading) md:h-10 md:py-2.5 md:text-sm",
        "product-card-action":
          "size-(--product-card-action-size) p-0 [&_svg:not([class*='size-'])]:size-(--product-card-action-icon-size)",
        "quick-add-quantity":
          "h-full w-10 shrink-0 p-0 [&_svg:not([class*='size-'])]:size-3",
        "cart-action":
          "h-(--cart-action-height) px-(--cart-action-padding-x) py-2.5 text-(length:--cart-action-font-size) leading-(--cart-action-leading)",
        "cart-continue":
          "min-h-(--cart-action-height) h-auto px-(--cart-action-padding-x) py-2.5 text-(length:--cart-action-font-size) leading-(--cart-action-leading) whitespace-normal md:px-(--cart-empty-button-padding-x-desktop)",
        modal:
          "h-(--modal-control-height) px-(--modal-button-padding-x) py-2.5 text-(length:--modal-font-size) leading-(--modal-button-leading)",
        "modal-link":
          "h-auto p-0 text-(length:--modal-font-size) leading-(--modal-leading)",
        close:
          "size-(--close-button-control-size) p-0 [&_svg:not([class*='size-'])]:size-(--close-button-icon-size) [&_svg]:stroke-[length:var(--close-button-icon-stroke-width)]",
        "search-submit":
          "size-(--search-input-height) p-0 [&_svg:not([class*='size-'])]:size-(--search-submit-icon-size) [&_svg]:stroke-[1.5]",
        "search-keyword":
          "h-auto px-5 py-2 text-(length:--search-input-font-size) leading-normal",
        "search-results":
          "h-(--search-results-button-height) px-(--search-results-button-padding-x) py-2.5 text-(length:--search-input-font-size) leading-[1.2]",
        "topbar-social": "size-(--topbar-social-icon-size) border-0",
        "social-gallery":
          "size-(--social-gallery-button-size) p-0 [&_svg:not([class*='size-'])]:size-(--social-gallery-icon-size)",
        "header-icon":
          "size-(--header-control-size) rounded-none [&_svg:not([class*='size-'])]:size-(--header-icon-size) [&_svg]:stroke-[1.5]",
        hero: "h-(--hero-button-height) px-(--hero-button-padding-x) text-[0.9375rem]",
        "hero-arrow": "size-12 [&_svg:not([class*='size-'])]:size-5",
        "hero-dot": "size-(--hero-pagination-size) p-0",
        "category-dot": "size-(--category-pagination-size) p-0",
        "product-rail-dot": "size-(--product-rail-pagination-size) p-0",
        banner:
          "min-h-(--banner-button-height) h-auto px-(--banner-button-padding-x) py-2",
        "banner-dot": "size-(--banner-pagination-size) p-0",
        "banner-link":
          "h-auto p-0 pb-[calc(var(--banner-link-underline-gap)+var(--banner-link-underline-thickness))]",
        "banner-one":
          "min-h-(--banner-one-button-height) h-auto px-(--banner-one-button-padding-x) py-2.5",
        "menu-promo":
          "h-(--header-promo-button-height) min-w-0 px-4 text-sm whitespace-normal text-center",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
