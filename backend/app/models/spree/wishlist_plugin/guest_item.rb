module Spree
  module WishlistPlugin
    class GuestItem < Spree.base_class
      self.table_name = 'spree_wishlist_guest_items'
      include Spree::SingleStoreResource

      belongs_to :product, class_name: 'Spree::Product'
      belongs_to :variant, class_name: 'Spree::Variant'
      validates :visitor_digest, :expires_at, presence: true
      validates :product_id, uniqueness: { scope: [:store_id, :visitor_digest] }
      scope :active, -> { where('expires_at > ?', Time.current) }

      def self.digest(token)
        return unless token.is_a?(String) && token.match?(/\A[0-9a-f]{64}\z/)

        Digest::SHA256.hexdigest(token)
      end
    end
  end
end
