module Spree
  module Api
    module V3
      module Admin
        module Wishlist
          class RankingsController < Spree::Api::V3::Admin::BaseController
            scoped_resource :wishlist

            def index
              authorize! :read, Spree::WishlistPlugin::GuestItem
              page = params[:page].to_i.clamp(1, 100_000)
              limit = params[:limit].present? ? params[:limit].to_i.clamp(1, 100) : 20
              render json: Spree::WishlistPlugin::Rankings.call(store: current_store, page: page, limit: limit, search: params[:search])
            end
          end
        end
      end
    end
  end
end
