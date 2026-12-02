module Spree
  module Api
    module V3
      module Store
        module Wishlist
          class SharesController < BaseController
            def create
              render json: { data: { token: list.share.token } }
            end

            def show
              share = Spree::WishlistPlugin::Share.for_store(current_store).find_by!(token: params[:token])
              render_items(share.items)
            end
          end
        end
      end
    end
  end
end
