require 'digest'
module Spree
  module WishlistPlugin
    class ProductActivity
      class Invalid < StandardError; end
      WINDOW_SECONDS = 90
      HEARTBEAT_SECONDS = 30
      def self.actual(store:, channel:, product_ids:, kind:, now: Time.current)
        return {} if product_ids.empty?
        if kind == 'viewers'
          ViewerSession.for_store(store).where(channel_id: channel.id, product_id: product_ids, last_seen_at: (now - WINDOW_SECONDS.seconds)..now).group(:product_id).count
        else
          # Aggregate native quantities without joining payments/refunds, which multiply line items.
          Spree::LineItem.joins(:order, :variant).
            where(spree_orders: { store_id: store.id, channel_id: channel.id, status: 'placed',
              payment_status: %w[paid overcharged partially_refunded], completed_at: (now - 24.hours)..now }).
            where(spree_variants: { product_id: product_ids }).group('spree_variants.product_id').sum(:quantity)
        end
      end
      def self.heartbeat(store:, channel:, product:, token:, now: Time.current)
        ViewerSession.for_store(store).where('last_seen_at < ?', now - WINDOW_SECONDS.seconds).delete_all
        ViewerSession.upsert_all([{store_id: store.id, channel_id: channel.id, product_id: product.id,
          visitor_digest: Digest::SHA256.hexdigest("#{store.id}:#{token}"), last_seen_at: now}],
          unique_by: :idx_wishlist_viewer_identity, update_only: [:last_seen_at], record_timestamps: false)
      end
      def self.generate(store:, products:, kind:, minimum:, maximum:)
        unless minimum.is_a?(Integer) && maximum.is_a?(Integer) && minimum.between?(0, ProductDisplay::MAX_QUANTITY) && maximum.between?(minimum, ProductDisplay::MAX_QUANTITY)
          raise Invalid, 'Provide an integer range from 0 to 1000000 with minimum <= maximum'
        end
        raise Invalid, 'Generate at most 10000 products' if products.count > 10_000
        count = 0
        ProductDisplay.transaction do
          products.find_in_batches(batch_size: 500) do |batch|
            now = Time.current
            records = batch.map { |product| {store_id: store.id, product_id: product.id, kind: kind,
              virtual_quantity: Random.rand(minimum..maximum), enabled: true, created_at: now, updated_at: now} }
            ProductDisplay.upsert_all(records, unique_by: :idx_wishlist_display_product_kind,
              update_only: [:virtual_quantity, :updated_at], record_timestamps: false)
            count += records.size
          end
        end
        count
      end
    end
  end
end
