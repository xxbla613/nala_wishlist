module Spree
  module Api
    module V3
      module Admin
        module Wishlist
          class SettingsController < Spree::Api::V3::Admin::BaseController
            scoped_resource :wishlist

            def show
              authorize! :read, Spree::WishlistPlugin::Setting
              render_settings(Spree::WishlistPlugin::Setting.for(current_store))
            end

            def update
              authorize! :update, Spree::WishlistPlugin::Setting
              incoming = params[:share_platforms]
              unless incoming.is_a?(ActionController::Parameters) && (incoming.keys - Spree::WishlistPlugin::Setting::SHARE_PLATFORMS).empty? &&
                  incoming.values.all? { |value| [true, false].include?(value) }
                return render_error(code: 'wishlist_settings_invalid', message: 'Provide supported share platform switches',
                                    status: :unprocessable_content)
              end

              record = Spree::WishlistPlugin::Setting.find_or_create_by!(store: current_store)
              record.with_lock do
                record.assign_attributes(share_platforms: record.share_platforms.merge(incoming.permit(*Spree::WishlistPlugin::Setting::SHARE_PLATFORMS).to_h))
                return render_errors(record.errors) unless record.save
              end
              render_settings(record)
            end

            private

            def render_settings(record)
              render json: { data: { share_platforms: record.share_platforms, updated_at: record.updated_at } }
            end
          end
        end
      end
    end
  end
end
