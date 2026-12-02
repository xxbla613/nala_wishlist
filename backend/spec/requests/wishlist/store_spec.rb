require 'rails_helper'

RSpec.describe 'Wishlist Store API', type: :request do
  let(:store) { FactoryBot.create(:store) }
  let(:public_key) { FactoryBot.create(:api_key, store: store) }
  let(:visitor) { 'a' * 64 }
  let(:headers) { { 'X-Spree-Api-Key' => public_key.plaintext_token, 'X-Spree-Wishlist-Token' => visitor } }
  let(:product) { FactoryBot.create(:product, store: store) }
  let(:customer) { FactoryBot.create(:customer) }
  let(:customer_headers) { headers.merge('Authorization' => "Bearer #{Spree::Api::V3::TestingSupport.generate_jwt(customer)}") }

  def save_product(request_headers = headers, **params)
    patch "/api/v3/store/wishlist/items/#{product.prefixed_id}", params: params, headers: request_headers, as: :json
  end

  def payload
    JSON.parse(response.body)
  end

  it 'requires a publishable key' do
    get '/api/v3/store/wishlist/items'
    expect(response).to have_http_status(:unauthorized)
  end

  it 'persists one guest save per product, serializes native product data, and removes it' do
    2.times do
      save_product
      expect(response).to have_http_status(:ok), response.body
    end
    expect(Spree::WishlistPlugin::GuestItem.count).to eq(1)
    expect(Spree::WishlistPlugin::GuestItem.last.visitor_digest).not_to eq(visitor)
    get '/api/v3/store/wishlist/items', headers: headers
    expect(response).to have_http_status(:ok), response.body
    expect(payload['data'].length).to eq(1)
    expect(payload['data'][0]).to include('product_id' => product.prefixed_id, 'variant_id' => product.default_variant.prefixed_id)
    expect(payload['data'][0]['product']).to include('id' => product.prefixed_id, 'name' => product.name)
    expect(payload['data'][0]['product']['price']).to include('currency' => 'USD')
    expect(response.headers['Cache-Control']).to include('no-store')
    delete "/api/v3/store/wishlist/items/#{product.prefixed_id}", headers: headers
    expect(response).to have_http_status(:no_content)
    expect(Spree::WishlistPlugin::GuestItem.count).to eq(0)
  end

  it 'returns a validation response without a usable guest identity' do
    save_product(headers.except('X-Spree-Wishlist-Token'))
    expect(response).to have_http_status(:unprocessable_content)
    expect(payload.dig('error', 'code')).to eq('wishlist_invalid')
    expect(Spree::WishlistPlugin::GuestItem.count).to eq(0)
  end

  it 'isolates visitors and stores and excludes expired saves' do
    save_product
    get '/api/v3/store/wishlist/items', headers: headers.merge('X-Spree-Wishlist-Token' => 'b' * 64)
    expect(payload['data']).to eq([])
    other_key = FactoryBot.create(:api_key, store: FactoryBot.create(:store))
    get '/api/v3/store/wishlist/items', headers: headers.merge('X-Spree-Api-Key' => other_key.plaintext_token)
    expect(payload['data']).to eq([])
    Spree::WishlistPlugin::GuestItem.last.update!(expires_at: 1.second.ago)
    get '/api/v3/store/wishlist/items', headers: headers
    expect(payload['data']).to eq([])
  end

  it 'rejects a foreign product, a foreign variant and an unavailable product' do
    other_product = FactoryBot.create(:product, store: FactoryBot.create(:store))
    patch "/api/v3/store/wishlist/items/#{other_product.prefixed_id}", headers: headers, as: :json
    expect(response).to have_http_status(:not_found)
    save_product(variant_id: other_product.default_variant.prefixed_id)
    expect(response).to have_http_status(:not_found)
    product.update!(status: 'draft')
    save_product
    expect(response).to have_http_status(:not_found)
    expect(Spree::WishlistPlugin::GuestItem.count).to eq(0)
  end

  it 'does not expose an archived saved product' do
    save_product
    product.update!(status: 'draft')
    get '/api/v3/store/wishlist/items', headers: headers
    expect(payload['data']).to eq([])
    delete "/api/v3/store/wishlist/items/#{product.prefixed_id}", headers: headers
    expect(response).to have_http_status(:no_content)
    expect(Spree::WishlistPlugin::GuestItem.count).to eq(0)
  end

  it 'uses native account storage and does not allow guests to request a merge' do
    post '/api/v3/store/wishlist/items/merge', headers: headers
    expect(response).to have_http_status(:unauthorized)
    2.times { save_product(customer_headers) }
    expect(response).to have_http_status(:ok), response.body
    expect(customer.wishlists.for_store(store).count).to eq(1)
    expect(customer.wishlists.for_store(store).first.wishlist_items.count).to eq(1)
    expect(Spree::WishlistPlugin::GuestItem.count).to eq(0)
    stranger = FactoryBot.create(:customer)
    other_headers = headers.merge('Authorization' => "Bearer #{Spree::Api::V3::TestingSupport.generate_jwt(stranger)}")
    get '/api/v3/store/wishlist/items', headers: other_headers
    expect(payload['data']).to eq([])
  end

  it 'merges overlaps exactly once and removes the guest copies after success' do
    save_product
    save_product(customer_headers)
    second = FactoryBot.create(:product, store: store)
    patch "/api/v3/store/wishlist/items/#{second.prefixed_id}", headers: headers, as: :json
    2.times do
      post '/api/v3/store/wishlist/items/merge', headers: customer_headers
      expect(response).to have_http_status(:no_content), response.body
    end
    expect(Spree::WishlistPlugin::GuestItem.count).to eq(0)
    expect(customer.wishlists.for_store(store).first.wishlist_items.count).to eq(2)
    get '/api/v3/store/wishlist/items', headers: customer_headers
    expect(payload['data'].pluck('product_id')).to match_array([product.prefixed_id, second.prefixed_id])
  end
end
