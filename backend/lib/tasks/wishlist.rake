namespace :wishlist do
  desc 'Remove expired anonymous wishlist items (account wishlists are retained)'
  task purge_expired: :environment do
    Spree::Store.find_each do |store|
      Spree::WishlistPlugin::ViewerSession.for_store(store).where('last_seen_at < ?', 90.seconds.ago).in_batches.delete_all
      Spree::WishlistPlugin::GuestItem.for_store(store).where(expires_at: ..Time.current).in_batches.delete_all
    end
  end
end
