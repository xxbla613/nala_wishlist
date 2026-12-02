module Spree
  module Api
    module V3
      module Store
        module Wishlist
          class BaseController < Spree::Api::V3::Store::BaseController
            include Spree::Api::V3::Store::StorefrontProducts

            after_action -> { response.headers['Cache-Control'] = 'private, no-store' }
            rescue_from Spree::WishlistPlugin::List::InvalidList do |error|
              render_error(code: 'wishlist_invalid', message: error.message, status: :unprocessable_content)
            end

            private

            def render_items(items)
              records = items.select { |item| item.variant.present? }
              product_ids = records.map { |item| item.variant.product_id }
              visible = storefront_products.where(id: product_ids).includes(:tags, default_variant: :prices).index_by(&:id)
              data = records.uniq { |item| item.variant.product_id }.filter_map do |item|
                product = visible[item.variant.product_id]
                next unless product

                { product_id: product.prefixed_id, variant_id: item.variant.prefixed_id, product: serialize_resource(product) }
              end
              render json: { data: data }
            end

            def list
              @list ||= Spree::WishlistPlugin::List.new(store: current_store, customer: current_user,
                                                        visitor_token: request.headers['X-Spree-Wishlist-Token'])
            end

            def serializer_class
              Spree.api.product_serializer
            end
          end
        end
      end
    end
  end
end
