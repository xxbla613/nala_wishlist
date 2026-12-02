module Spree
  module Api
    module V3
      module Store
        module Wishlist
          class ActivityController < Spree::Api::V3::Store::BaseController
            include Spree::Api::V3::Store::StorefrontProducts
            rescue_from Spree::WishlistPlugin::ProductActivity::Invalid do |error|
              render_error(code: 'wishlist_activity_invalid', message: error.message, status: :unprocessable_content)
            end
            def create
              response.headers['Cache-Control'] = 'private, no-store'
              id = params[:product_id]
              raise Spree::WishlistPlugin::ProductActivity::Invalid, 'Provide a product ID' unless id.is_a?(String) && id.match?(/\Aprod_[A-Za-z0-9]+\z/)
              product = storefront_products.find_by_prefix_id!(id)
              setting = Spree::WishlistPlugin::Setting.for(current_store)
              configs = Spree::WishlistPlugin::ProductDisplay.for_store(current_store).where(product_id: product.id).index_by(&:kind)
              data = {product_id: product.prefixed_id, sales: nil, viewers: nil, heartbeat_seconds: 30}
              %w[sales viewers].each do |kind|
                next unless setting.public_send("#{kind}_enabled")
                config = configs[kind]
                next if config && !config.enabled
                if kind == 'viewers'
                  token = request.headers['X-Spree-Wishlist-Activity']
                  unless token.is_a?(String) && token.match?(/\A[0-9a-f]{64}\z/)
                    raise Spree::WishlistPlugin::ProductActivity::Invalid, 'Provide a valid anonymous activity token'
                  end
                  Spree::WishlistPlugin::ProductActivity.heartbeat(store: current_store, channel: current_channel, product: product, token: token)
                end
                actual = Spree::WishlistPlugin::ProductActivity.actual(store: current_store, channel: current_channel, product_ids: [product.id], kind: kind)[product.id].to_i
                data[kind.to_sym] = config&.virtual_quantity.to_i + actual
              end
              render json: {data: data}
            end
          end
        end
      end
    end
  end
end
