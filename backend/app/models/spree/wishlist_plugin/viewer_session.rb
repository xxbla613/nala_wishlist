module Spree
  module WishlistPlugin
    class ViewerSession < Spree.base_class
      self.table_name = 'spree_wishlist_viewer_sessions'
      include Spree::SingleStoreResource
      belongs_to :channel, class_name: 'Spree::Channel'
      belongs_to :product, class_name: 'Spree::Product'
    end
  end
end
