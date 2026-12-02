module Spree
  module Api
    module V3
      module Admin
        module Wishlist
          class DisplaysController < Spree::Api::V3::Admin::BaseController
            scoped_resource :wishlist
            rescue_from Spree::WishlistPlugin::ProductActivity::Invalid do |error|
              render_error(code: 'wishlist_activity_invalid', message: error.message, status: :unprocessable_content)
            end
            before_action :validate_kind
            def index
              authorize! :read, Spree::WishlistPlugin::ProductDisplay
              channel = params[:channel_id].present? ? current_store.channels.where(active: true).find_by_prefix_id!(params[:channel_id]) : current_store.default_channel
              page = params[:page].to_i.clamp(1, 100_000)
              limit = 20
              scope = filtered_products
              count = scope.count
              products = scope.order(:name, :id).offset((page - 1) * limit).limit(limit).to_a
              configs = displays.where(product_id: products.map(&:id)).index_by(&:product_id)
              actual = Spree::WishlistPlugin::ProductActivity.actual(store: current_store, channel: channel, product_ids: products.map(&:id), kind: kind)
              render json: {data: products.map { |product|
                config = configs[product.id]
                {product_id: product.prefixed_id, name: product.name, slug: product.slug,
                 virtual_quantity: config&.virtual_quantity.to_i, actual_quantity: actual[product.id].to_i,
                 display_quantity: config&.virtual_quantity.to_i + actual[product.id].to_i, enabled: config ? config.enabled : true}
              }, meta: {page: page, pages: (count.to_f / limit).ceil, count: count, all_count: active_products.count,
                enabled: Spree::WishlistPlugin::Setting.for(current_store).public_send("#{kind}_enabled"),
                channel_id: channel.prefixed_id, channels: current_store.channels.where(active: true).order(:name).map { |ch| {id: ch.prefixed_id, name: ch.name} }}}
            end
            def update
              authorize! :update, Spree::WishlistPlugin::ProductDisplay
              unless params[:virtual_quantity].is_a?(Integer) && [true, false].include?(params[:enabled])
                raise Spree::WishlistPlugin::ProductActivity::Invalid, 'Provide an integer virtual_quantity and boolean enabled'
              end
              product = current_store.products.find_by_prefix_id!(params[:product_id])
              record = displays.find_or_initialize_by(product: product)
              record.assign_attributes(virtual_quantity: params[:virtual_quantity], enabled: params[:enabled])
              return render_errors(record.errors) unless record.save
              render json: {data: {product_id: product.prefixed_id, virtual_quantity: record.virtual_quantity, enabled: record.enabled}}
            end
            def settings
              authorize! :update, Spree::WishlistPlugin::ProductDisplay
              raise Spree::WishlistPlugin::ProductActivity::Invalid, 'Provide boolean enabled' unless [true, false].include?(params[:enabled])
              setting = Spree::WishlistPlugin::Setting.find_or_create_by!(store: current_store)
              setting.update!("#{kind}_enabled" => params[:enabled])
              render json: {data: {enabled: setting.public_send("#{kind}_enabled")}}
            end
            def generate
              authorize! :update, Spree::WishlistPlugin::ProductDisplay
              products = case params[:target]
              when 'all' then active_products
              when 'filtered' then filtered_products
              when 'selected'
                ids = params[:product_ids]
                unless ids.is_a?(Array) && ids.length.between?(1, 1000) && ids.all? { |id| id.is_a?(String) && id.match?(/\Aprod_[A-Za-z0-9]+\z/) }
                  raise Spree::WishlistPlugin::ProductActivity::Invalid, 'Select 1 to 1000 product IDs'
                end
                selected = active_products.where(id: ids.uniq.map { |id| Spree::Product.decode_prefixed_id(id) })
                raise ActiveRecord::RecordNotFound unless selected.count == ids.uniq.length
                selected
              else raise Spree::WishlistPlugin::ProductActivity::Invalid, 'Choose selected, filtered or all products'
              end
              count = Spree::WishlistPlugin::ProductActivity.generate(store: current_store, products: products, kind: kind,
                minimum: params[:minimum], maximum: params[:maximum])
              render json: {data: {affected: count}}
            end
            private
            def kind = params[:kind]
            def validate_kind
              raise ActiveRecord::RecordNotFound unless Spree::WishlistPlugin::ProductDisplay::KINDS.include?(kind)
            end
            def displays = Spree::WishlistPlugin::ProductDisplay.for_store(current_store).where(kind: kind)
            def active_products = current_store.products.where(status: 'active')
            def filtered_products
              return active_products if params[:search].blank?
              active_products.where('spree_products.name ILIKE ?', "%#{Spree::Product.sanitize_sql_like(params[:search].to_s.first(200))}%")
            end
          end
        end
      end
    end
  end
end
