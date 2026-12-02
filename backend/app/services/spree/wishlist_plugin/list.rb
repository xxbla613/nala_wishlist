module Spree
  module WishlistPlugin
    # The account list uses Spree's native tables; only anonymous saves need extension storage.
    class List
      class InvalidList < ArgumentError; end

      LIMIT = 200

      def initialize(store:, customer:, visitor_token:)
        @store = store
        @customer = customer if customer.is_a?(Spree.customer_class)
        @digest = GuestItem.digest(visitor_token)
      end

      def items
        return guest_items.active.includes(:variant).order(created_at: :desc).to_a unless @customer

        customer_items.includes(:variant).order(created_at: :desc).to_a
      end

      def add(product:, variant:)
        if @customer
          @customer.with_lock do
            wishlist = default_wishlist || @customer.wishlists.create!(store: @store, name: 'Wishlist', is_default: true, is_private: true)
            unless customer_items.joins(:variant).exists?(spree_variants: { product_id: product.id })
              raise InvalidList, 'Wishlist is full' if customer_items.joins(:variant).distinct.count('spree_variants.product_id') >= LIMIT

              wishlist.wishlist_items.create!(variant: variant, quantity: 1)
            end
          end
        else
          raise InvalidList, 'A wishlist visitor token is required' unless @digest

          @store.with_lock do
            raise InvalidList, 'Wishlist is full' if guest_items.active.count >= LIMIT && !guest_items.active.exists?(product: product)

            record = guest_items.find_or_initialize_by(product: product)
            record.assign_attributes(variant: variant, expires_at: 180.days.from_now)
            record.save!
          end
        end
      end

      def remove(product_id:)
        if @customer
          @customer.with_lock do
            customer_items.where(variant_id: Spree::Variant.where(product_id: product_id).select(:id)).destroy_all
          end
        else
          guest_items.where(product_id: product_id).delete_all
        end
      end

      def merge(visible_products:)
        return unless @customer && @digest

        @customer.with_lock do
          incoming = guest_items.active.where(product_id: visible_products.select(:id)).includes(:variant).to_a
          wishlist = default_wishlist
          existing = customer_items.joins(:variant).distinct.pluck('spree_variants.product_id')
          incoming.each do |item|
            next unless item.variant
            next if existing.include?(item.product_id)
            raise InvalidList, 'Wishlist is full' if existing.length >= LIMIT

            wishlist ||= @customer.wishlists.create!(store: @store, name: 'Wishlist', is_default: true, is_private: true)
            wishlist.wishlist_items.create!(variant: item.variant, quantity: 1)
            existing << item.product_id
          end
          # Delete only after every insertion succeeds; a failed merge retains the guest list.
          guest_items.where(id: incoming.map(&:id)).delete_all
          # Previously shared guest links continue following the account after login.
          Share.for_store(@store).where(customer_id: nil, visitor_digest: @digest).
            update_all(customer_id: @customer.id, visitor_digest: nil, updated_at: Time.current)
        end
      end

      def share
        if @customer
          @customer.with_lock do
            Share.for_store(@store).where(customer: @customer).order(:id).first || Share.create!(store: @store, customer: @customer)
          end
        else
          raise InvalidList, 'A wishlist visitor token is required' unless @digest

          @store.with_lock do
            Share.for_store(@store).find_or_create_by!(visitor_digest: @digest)
          end
        end
      end

      private

      def customer_items
        Spree::WishlistItem.where(wishlist_id: @customer.wishlists.for_store(@store).select(:id))
      end

      def default_wishlist
        @customer.wishlists.for_store(@store).order(is_default: :desc, id: :asc).first
      end

      def guest_items
        GuestItem.for_store(@store).where(visitor_digest: @digest || 'missing')
      end
    end
  end
end
