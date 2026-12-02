# Standalone extension registration; model/controller code stays under WishlistPlugin / wishlist namespaces.
Spree.permissions.register_scope(:wishlist, group: :marketing,
                                resources: -> { [Spree::WishlistPlugin::GuestItem, Spree::WishlistPlugin::Setting, Spree::WishlistPlugin::ProductDisplay] })
