# Nala Wishlist backend

Independent Rails engine for Spree 6.0.7. Reuses native Spree::Wishlist, WishlistItem, customer identity, products and store scopes. Only anonymous saves, read-only share capabilities and share platform settings have extension tables. No review or affiliate API is included.

Install the packaged gem, run spree_nala_wishlist:install through the Spree CLI, migrate and restart. The generator copies three extension migrations and is repeatable; native core wishlist migrations are not copied. Companion dashboard package uses native plugin discovery. Guests expire after 180 days; run wishlist:purge_expired regularly. Account collections remain native.

Shared links are bearer capabilities for the current list, without email/customer identity, and continue following a guest list after its owner logs in. Treat link possession as read access; do not put links in public analytics logs. Disabling a share platform hides that sharing method and does not revoke existing links. Deactivation retains all native and extension data; do not drop tables automatically.
