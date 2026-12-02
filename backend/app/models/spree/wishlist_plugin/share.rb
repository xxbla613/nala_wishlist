module Spree
  module WishlistPlugin
    # A read-only capability for a live list; no product or price data is copied.
    class Share < Spree.base_class
      self.table_name = 'spree_wishlist_shares'
      include Spree::SingleStoreResource

      has_secure_token :token, length: 32
      belongs_to :customer, class_name: "::#{Spree.customer_class}", optional: true
      validates :visitor_digest, format: { with: /\A[0-9a-f]{64}\z/ }, allow_nil: true
      validate :one_owner

      def items
        if customer_id
          raise ActiveRecord::RecordNotFound unless customer

          List.new(store: store, customer: customer, visitor_token: nil).items
        else
          GuestItem.for_store(store).active.where(visitor_digest: visitor_digest).includes(:variant).order(created_at: :desc).to_a
        end
      end

      private

      def one_owner
        errors.add(:base, 'A share must belong to exactly one customer or visitor') if customer_id.present? == visitor_digest.present?
      end
    end
  end
end
