# Nala Wishlist repository

Read README.md, REPOSITORY-SNAPSHOT.md, DEPLOYMENT.md and HOST-INTEGRATION.md first.

- Keep backend/, packages/dashboard and packages/storefront independently installable. Reuse Spree native Wishlist/WishlistItem, customers/stores/products/market pricing/permissions.
- examples/spree7-storefront is optional host-theme reference, not a package runtime dependency or complete Next app. Do not import it from installable packages.
- Backend/Ruby/database commands run through a compatible, ejected Spree host CLI. Existing tools generally expect plugins/nala-wishlist/ under that host.
- Read host AGENTS and applicable Spree skills. Admin UI needs both spree-dashboard and spree-dashboard-plugins; reusable backend needs spree-extensions; frontend uses spree-storefront.
- Do not fork core, copy native Wishlist migrations, deep-import siblings or maintain parallel customer/product tables.
- Preserve visitor httpOnly cookies, hashed visitor tokens, customer/store isolation and share capability-link privacy. Never log or commit live tokens/credentials.
- Product activity virtual bases and actual counts remain distinct; independent browser count is not a count of natural persons. No invented fallback values.
- Never reset databases, auto-enable display switches, delete historical lists, expand permissions, publish packages or modify production without explicit authorization.
