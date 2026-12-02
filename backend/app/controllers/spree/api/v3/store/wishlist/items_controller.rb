module Spree
  module Api
    module V3
      module Store
        module Wishlist
          class ItemsController < BaseController
            before_action :require_authentication!, only: :merge

            def index
              render_items(list.items)
            end

            def update
              product = storefront_products.find_by_prefix_id!(params[:product_id])
              variant = params[:variant_id].present? ? storefront_variants.find_by_prefix_id!(params[:variant_id]) : product.default_variant
              raise ActiveRecord::RecordNotFound unless variant.product_id == product.id

              list.add(product: product, variant: variant)
              render json: { data: { product_id: product.prefixed_id } }
            end

            def destroy
              # Removal is allowed for a saved product even if it has since been archived.
              product = current_store.products.find_by_prefix_id!(params[:product_id])
              list.remove(product_id: product.id)
              head :no_content
            end

            def merge
              list.merge(visible_products: storefront_products)
              head :no_content
            end
          end
        end
      end
    end
  end
end
