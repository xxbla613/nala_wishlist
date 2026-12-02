require 'rails_helper'

RSpec.describe 'Shared wishlist Store API', type: :request do
  let(:store) { create(:store) }
  let(:api_key) { create(:api_key, store: store) }
  let(:visitor) { 'e' * 64 }
  let(:headers) { { 'X-Spree-Api-Key' => api_key.plaintext_token, 'X-Spree-Wishlist-Token' => visitor } }
  let(:reader_headers) { headers.except('X-Spree-Wishlist-Token') }
  let(:customer) { create(:customer) }
  let(:customer_headers) { headers.merge('Authorization' => "Bearer #{Spree::Api::V3::TestingSupport.generate_jwt(customer)}") }
  let(:product) { create(:product, store: store) }

  def save_product(item = product, request_headers = headers)
    patch "/api/v3/store/wishlist/items/#{item.prefixed_id}", headers: request_headers, as: :json
    expect(response).to have_http_status(:ok), response.body
  end

  def create_share(request_headers = headers)
    post '/api/v3/store/wishlist/shares', headers: request_headers, as: :json
    expect(response).to have_http_status(:ok), response.body
    JSON.parse(response.body).dig('data', 'token')
  end

  def shared_items(token, request_headers = reader_headers)
    get "/api/v3/store/wishlist/shares/#{token}", headers: request_headers
    expect(response).to have_http_status(:ok), response.body
    JSON.parse(response.body).fetch('data')
  end

  it 'shares the whole live guest list without exposing a visitor credential or adding ranking saves' do
    save_product
    second = create(:product, store: store)
    save_product(second)
    token = create_share
    expect(token).to match(/\A[A-Za-z0-9]{32}\z/)
    expect(token).not_to eq(visitor)
    expect(create_share).to eq(token)
    expect(Spree::WishlistPlugin::Share.for_store(store).count).to eq(1)
    expect(Spree::WishlistPlugin::GuestItem.for_store(store).count).to eq(2)
    expect(shared_items(token).pluck('product_id')).to match_array([product.prefixed_id, second.prefixed_id])
    expect(response.body).not_to include('visitor_digest', visitor, customer.email)
    expect(response.headers['Cache-Control']).to include('no-store')
    delete "/api/v3/store/wishlist/items/#{product.prefixed_id}", headers: headers
    expect(shared_items(token).pluck('product_id')).to eq([second.prefixed_id])
  end

  it 'isolates the recipient list and a shared token cannot authorize edits of the owner list' do
    save_product
    token = create_share
    get '/api/v3/store/wishlist/items', headers: reader_headers
    expect(JSON.parse(response.body)['data']).to eq([])
    delete "/api/v3/store/wishlist/items/#{product.prefixed_id}", headers: reader_headers.merge('X-Spree-Wishlist-Token' => token)
    expect(Spree::WishlistPlugin::GuestItem.for_store(store).count).to eq(1)
    expect(shared_items(token).size).to eq(1)
    patch "/api/v3/store/wishlist/shares/#{token}", headers: reader_headers, as: :json
    expect(response).to have_http_status(:not_found)
  end

  it 'uses all native account lists, deduplicates products and does not disclose the owner' do
    2.times do |i|
      list = customer.wishlists.create!(store: store, name: "Private #{i}", is_private: true)
      list.wishlist_items.create!(variant: product.default_variant)
    end
    token = create_share(customer_headers)
    expect(shared_items(token).pluck('product_id')).to eq([product.prefixed_id])
    expect(response.body).not_to include(customer.email, 'customer_id', 'Private 0')
    stranger = create(:customer)
    expect(create_share(headers.merge('Authorization' => "Bearer #{Spree::Api::V3::TestingSupport.generate_jwt(stranger)}"))).not_to eq(token)
  end

  it 'preserves guest share links when the wishlist merges into an account' do
    save_product
    token = create_share
    second = create(:product, store: store)
    save_product(second, customer_headers)
    post '/api/v3/store/wishlist/items/merge', headers: customer_headers
    expect(response).to have_http_status(:no_content)
    expect(Spree::WishlistPlugin::Share.for_store(store).find_by!(token: token).customer).to eq(customer)
    expect(shared_items(token).pluck('product_id')).to match_array([product.prefixed_id, second.prefixed_id])
    expect(create_share(customer_headers)).to eq(token)
  end

  it 'keeps the original guest share unchanged if the account merge rolls back' do
    stub_const('Spree::WishlistPlugin::List::LIMIT', 1)
    save_product
    token = create_share
    save_product(create(:product, store: store), customer_headers)
    post '/api/v3/store/wishlist/items/merge', headers: customer_headers
    expect(response).to have_http_status(:unprocessable_content)
    expect(shared_items(token).pluck('product_id')).to eq([product.prefixed_id])
    expect(Spree::WishlistPlugin::Share.for_store(store).find_by!(token: token).customer_id).to be_nil
  end

  it 'requires a publishable key and refuses cross-store and unknown tokens' do
    save_product
    token = create_share
    get "/api/v3/store/wishlist/shares/#{token}"
    expect(response).to have_http_status(:unauthorized)
    other_key = create(:api_key, store: create(:store))
    get "/api/v3/store/wishlist/shares/#{token}", headers: { 'X-Spree-Api-Key' => other_key.plaintext_token }
    expect(response).to have_http_status(:not_found)
    get "/api/v3/store/wishlist/shares/#{'x' * 32}", headers: reader_headers
    expect(response).to have_http_status(:not_found)
    post '/api/v3/store/wishlist/shares', headers: reader_headers, as: :json
    expect(response).to have_http_status(:unprocessable_content)
  end

  it 'hides unavailable and expired guest products and uses current product prices' do
    save_product
    token = create_share
    product.default_variant.set_price('USD', 42)
    expect(shared_items(token).first.dig('product', 'price', 'amount').to_f).to eq(42)
    product.update!(status: 'draft')
    expect(shared_items(token)).to eq([])
    product.update!(status: 'active')
    Spree::WishlistPlugin::GuestItem.for_store(store).update_all(expires_at: 1.second.ago)
    expect(shared_items(token)).to eq([])
  end
end
