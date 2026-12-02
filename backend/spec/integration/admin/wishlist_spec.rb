require_relative '../../swagger_helper'

RSpec.describe 'Wishlist rankings', type: :request, openapi_spec: 'openapi/admin.yaml' do
  include ActiveSupport::Testing::TimeHelpers

  path '/api/v3/admin/wishlist/rankings' do
    get 'Rank products by their current wishlist audience' do
      tags 'Wishlist'
      operationId 'wishlist_rankings'
      admin_operation :read, :wishlist,
                      description: 'Counts each customer or unexpired guest browser once per product. ' \
                                   'Variants and lists are deduplicated. Removal decreases the count. Private identities are never returned.'
      parameter name: :page, in: :query, required: false, schema: { type: :integer, minimum: 1 }
      parameter name: :limit, in: :query, required: false, schema: { type: :integer, minimum: 1, maximum: 100 }
      parameter name: :search, in: :query, required: false, schema: { type: :string, maxLength: 200 }
      response '200', 'Current product rankings and global store summary' do
        schema type: :object, required: %w[data meta], properties: {
          data: { type: :array, items: { type: :object,
                                         required: %w[rank product_id name slug wishlist_count customer_count guest_count], properties: {
                                           rank: { type: :integer }, product_id: { type: :string }, name: { type: :string }, slug: { type: :string },
                                           wishlist_count: { type: :integer }, customer_count: { type: :integer }, guest_count: { type: :integer }
                                         } } },
          meta: { type: :object, required: %w[page limit count pages summary], properties: {
            page: { type: :integer }, limit: { type: :integer }, count: { type: :integer }, pages: { type: :integer },
            summary: { type: :object, required: %w[saves people products], properties: {
              saves: { type: :integer }, people: { type: :integer }, products: { type: :integer }
            } }
          } }
        }
        run_test! do |response|
          expect(JSON.parse(response.body).dig('meta', 'summary')).to eq('saves' => 0, 'people' => 0, 'products' => 0)
        end
      end
    end
  end
  path '/api/v3/admin/wishlist/settings' do
    get 'Read wishlist sharing switches' do
      tags 'Wishlist'
      operationId 'wishlist_settings'
      admin_operation :read, :wishlist
      response '200', 'Store-scoped switches; all enabled by default' do
        schema type: :object, required: ['data'], properties: {
          data: { type: :object, required: ['share_platforms'], properties: {
            share_platforms: { type: :object, additionalProperties: { type: :boolean } },
            updated_at: { type: :string, nullable: true }
          } }
        }
        run_test!
      end
    end
    patch 'Update wishlist sharing switches' do
      tags 'Wishlist'
      operationId 'wishlist_update_settings'
      admin_operation :update, :wishlist,
                      description: 'Merge supported boolean switches with current settings. Disabling all icons hides Share.'
      consumes 'application/json'
      parameter name: :body, in: :body, required: true, schema: {
        type: :object, required: ['share_platforms'], properties: {
          share_platforms: { type: :object, additionalProperties: false,
                             properties: Spree::WishlistPlugin::Setting::SHARE_PLATFORMS.index_with { { type: :boolean } } }
        }
      }
      let(:body) { { share_platforms: { facebook: false } } }
      response '200', 'Updated switches' do
        run_test! do |response|
          expect(JSON.parse(response.body).dig('data', 'share_platforms', 'facebook')).to be(false)
        end
      end
    end
  end
end
