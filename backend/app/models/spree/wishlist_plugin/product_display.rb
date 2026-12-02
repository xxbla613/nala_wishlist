module Spree
  module WishlistPlugin
    class ProductDisplay < Spree.base_class
      self.table_name = 'spree_wishlist_product_displays'
      include Spree::SingleStoreResource
      KINDS = %w[sales viewers].freeze
      MAX_QUANTITY = 1_000_000
      belongs_to :product, class_name: 'Spree::Product'
      validates :kind, inclusion: { in: KINDS }
      validates :virtual_quantity, numericality: { only_integer: true, greater_than_or_equal_to: 0, less_than_or_equal_to: MAX_QUANTITY }
      validates :enabled, inclusion: { in: [true, false] }
      validate { errors.add(:product, 'must belong to this store') if product && product.store_id != store_id }
    end
  end
end
