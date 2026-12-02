require_relative '../../swagger_helper'

RSpec.describe 'Store wishlist', type: :request, openapi_spec: 'openapi/store.yaml' do
  include ActiveSupport::Testing::TimeHelpers

  include_context 'API v3 Store guest'
  let(:visitor) { 'd' * 64 }
  let(:'X-Spree-Wishlist-Token') { visitor }
  let(:'x-spree-api-key') { api_key.plaintext_token }
  let(:product) { create(:product, store: store) }
  let(:product_id) { product.prefixed_id }

  path '/api/v3/store/wishlist/items' do
    get 'List visible saved products for the current guest or customer' do
      tags 'Wishlist'
      operationId 'store_wishlist_items'
      produces 'application/json'
      security [{ api_key: [] }]
      parameter name: 'x-spree-api-key', in: :header, type: :string, required: true
      parameter name: 'X-Spree-Wishlist-Token', in: :header, type: :string, required: false,
                description: 'Opaque 64-character lowercase hexadecimal browser token. Account sessions use native customer wishlists.'
      response '200', 'Saved visible products; empty when no list exists' do
        schema type: :object, required: ['data'], properties: {
          data: { type: :array, items: { type: :object, required: %w[product_id variant_id product], properties: {
            product_id: { type: :string }, variant_id: { type: :string }, product: { type: :object }
          } } }
        }
        run_test!
      end
    end
  end

  path '/api/v3/store/wishlist/items/{product_id}' do
    parameter name: :product_id, in: :path, type: :string, required: true
    patch 'Save one product idempotently' do
      tags 'Wishlist'
      operationId 'store_wishlist_save'
      produces 'application/json'
      consumes 'application/json'
      security [{ api_key: [] }]
      parameter name: 'x-spree-api-key', in: :header, type: :string, required: true
      parameter name: 'X-Spree-Wishlist-Token', in: :header, type: :string, required: false,
                description: 'Required for guests; optional for authenticated customers.'
      parameter name: :body, in: :body, required: false, schema: {
        type: :object, properties: { variant_id: { type: :string,
                                                   description: 'An available variant of the same product; defaults to the default variant.' } }
      }
      let(:body) { {} }
      response '200', 'Saved once per product' do
        run_test! do |response|
          expect(JSON.parse(response.body).dig('data', 'product_id')).to eq(product.prefixed_id)
        end
      end
    end
    delete 'Remove a saved product across this customer’s native lists or this guest browser' do
      tags 'Wishlist'
      operationId 'store_wishlist_remove'
      security [{ api_key: [] }]
      parameter name: 'x-spree-api-key', in: :header, type: :string, required: true
      parameter name: 'X-Spree-Wishlist-Token', in: :header, type: :string, required: false
      response '204', 'Removed; missing saves are a no-op' do
        run_test!
      end
    end
  end

  path '/api/v3/store/wishlist/items/merge' do
    post 'Merge the guest browser list into the authenticated customer account' do
      tags 'Wishlist'
      operationId 'store_wishlist_merge'
      security [{ api_key: [], bearer_auth: [] }]
      parameter name: 'x-spree-api-key', in: :header, type: :string, required: true
      parameter name: 'X-Spree-Wishlist-Token', in: :header, type: :string, required: false
      parameter name: :Authorization, in: :header, type: :string, required: true
      let(:Authorization) { "Bearer #{jwt_token}" }
      response '204', 'Merged atomically; duplicates removed; retry is safe' do
        run_test!
      end
    end
  end

  path '/api/v3/store/wishlist/shares' do
    post 'Create or reuse a read-only link to the entire current wishlist' do
      tags 'Wishlist'
      operationId 'store_wishlist_share'
      produces 'application/json'
      security [{ api_key: [] }]
      parameter name: 'x-spree-api-key', in: :header, type: :string, required: true
      parameter name: 'X-Spree-Wishlist-Token', in: :header, type: :string, required: false,
                description: 'Required for guests. Authenticated customers may use their bearer session instead.'
      response '200', 'Opaque read-only token; list membership remains live' do
        schema type: :object, required: ['data'], properties: {
          data: { type: :object, required: ['token'], properties: { token: { type: :string } } }
        }
        run_test!
      end
    end
  end

  path '/api/v3/store/wishlist/shares/{token}' do
    parameter name: :token, in: :path, type: :string, required: true, description: 'The opaque token returned when sharing the list.'
    let(:token) { Spree::WishlistPlugin::List.new(store: store, customer: nil, visitor_token: visitor).share.token }
    get 'Read the visible products in a shared wishlist without signing in' do
      tags 'Wishlist'
      operationId 'store_wishlist_shared_items'
      description 'Returns live visible products with current storefront prices. ' \
                  'Does not return customer or visitor identity and does not permit modifying the shared list.'
      produces 'application/json'
      security [{ api_key: [] }]
      parameter name: 'x-spree-api-key', in: :header, type: :string, required: true
      response '200', 'Visible shared products; a valid empty list returns an empty array' do
        schema type: :object, required: ['data'], properties: {
          data: { type: :array, items: { type: :object, required: %w[product_id variant_id product], properties: {
            product_id: { type: :string }, variant_id: { type: :string }, product: { type: :object }
          } } }
        }
        run_test!
      end
    end
  end
  path '/api/v3/store/wishlist/config' do
    get 'Read enabled wishlist sharing icons' do
      tags 'Wishlist'
      operationId 'store_wishlist_config'
      produces 'application/json'
      security [{ api_key: [] }]
      parameter name: 'x-spree-api-key', in: :header, type: :string, required: true
      response '200', 'Public store-scoped boolean switches; no owner identity required' do
        schema type: :object, required: ['data'], properties: {
          data: { type: :object, required: ['share_platforms'], properties: {
            share_platforms: { type: :object, additionalProperties: { type: :boolean } }
          } }
        }
        run_test!
      end
    end
  end
end
