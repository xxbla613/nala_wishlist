module Spree
  module WishlistPlugin
    class Setting < Spree.base_class
      self.table_name = 'spree_wishlist_settings'
      include Spree::SingleStoreResource

      SHARE_PLATFORMS = %w[facebook twitter linkedin tumblr reddit stumbleupon telegram whatsapp pocket digg vk email link].freeze
      DEFAULTS = SHARE_PLATFORMS.index_with(true).freeze
      validates :store_id, uniqueness: true
      validate :valid_platforms

      def self.for(store)
        find_by(store: store) || new(store: store)
      end

      def share_platforms
        value = super
        value.is_a?(Hash) ? DEFAULTS.merge(value) : value
      end

      private

      def valid_platforms
        value = share_platforms
        unless value.is_a?(Hash) && value.keys.sort == SHARE_PLATFORMS.sort && value.values.all? { |enabled| [true, false].include?(enabled) }
          errors.add(:share_platforms, 'Use supported platforms with boolean switches')
        end
      end
    end
  end
end
