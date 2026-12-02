module Spree
  module Api
    module V3
      module Store
        module Wishlist
          class ConfigController < Spree::Api::V3::Store::BaseController
            def show
              response.headers['Cache-Control'] = 'no-store'
              render json: { data: { share_platforms: Spree::WishlistPlugin::Setting.for(current_store).share_platforms } }
            end
          end
        end
      end
    end
  end
end
