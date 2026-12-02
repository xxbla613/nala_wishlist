require 'rails_helper'

RSpec.describe 'Wishlist Admin API', type: :request do
  let(:store) { FactoryBot.create(:store) }
  let(:key) { FactoryBot.create(:api_key, :secret, store: store, scopes: ['read_wishlist']) }
  let(:headers) { { 'X-Spree-Api-Key' => key.plaintext_token } }
  let(:product) { FactoryBot.create(:product, store: store) }
  let(:customer) { FactoryBot.create(:customer) }

  def guest_save(product_record = product, token = 'a' * 64, **options)
    Spree::WishlistPlugin::GuestItem.create!(store: store, product: product_record, variant: product_record.default_variant,
                                             visitor_digest: Spree::WishlistPlugin::GuestItem.digest(token), expires_at: 1.day.from_now, **options)
  end

  def payload
    JSON.parse(response.body)
  end

  it 'requires authentication and the wishlist scope' do
    get '/api/v3/admin/wishlist/rankings'
    expect(response).to have_http_status(:unauthorized)
    wrong_key = FactoryBot.create(:api_key, :secret, store: store, scopes: ['read_products'])
    get '/api/v3/admin/wishlist/rankings', headers: { 'X-Spree-Api-Key' => wrong_key.plaintext_token }
    expect(response).to have_http_status(:forbidden)
  end

  it 'counts each customer once across native lists and variants, and decreases on removal' do
    2.times do |index|
      wishlist = customer.wishlists.create!(store: store, name: "List #{index}")
      variant = index.zero? ? product.default_variant : FactoryBot.create(:variant, product: product)
      wishlist.wishlist_items.create!(variant: variant)
    end
    guest = guest_save
    guest_save(product, 'b' * 64, expires_at: 1.day.ago)
    get '/api/v3/admin/wishlist/rankings', headers: headers
    expect(response).to have_http_status(:ok), response.body
    expect(payload['data'].first).to include('product_id' => product.prefixed_id, 'rank' => 1, 'wishlist_count' => 2, 'customer_count' => 1,
                                             'guest_count' => 1)
    expect(payload.dig('meta', 'summary')).to eq('saves' => 2, 'people' => 2, 'products' => 1)
    guest.destroy!
    get '/api/v3/admin/wishlist/rankings', headers: headers
    expect(payload['data'].first['wishlist_count']).to eq(1)
  end

  it 'ranks, searches and paginates without exposing another store or customer identity' do
    guest_save
    second = FactoryBot.create(:product, store: store, name: 'Popular product')
    guest_save(second)
    guest_save(second, 'b' * 64)
    other_store = FactoryBot.create(:store)
    other = FactoryBot.create(:product, store: other_store)
    guest_save(other, 'c' * 64, store: other_store)
    get '/api/v3/admin/wishlist/rankings', params: { limit: 1 }, headers: headers
    expect(response).to have_http_status(:ok), response.body
    expect(payload['data'].pluck('product_id')).to eq([second.prefixed_id])
    expect(payload['meta']).to include('count' => 2, 'pages' => 2)
    expect(payload.dig('meta', 'summary')).to eq('saves' => 3, 'people' => 2, 'products' => 2)
    expect(response.body).not_to include('visitor_digest', 'customer_id', 'customer_email')
    get '/api/v3/admin/wishlist/rankings', params: { search: 'Popular', page: 1 }, headers: headers
    expect(payload['data'].pluck('product_id')).to eq([second.prefixed_id])
    get '/api/v3/admin/wishlist/rankings', params: { page: 2, limit: 1 }, headers: headers
    expect(payload['data'].first).to include('rank' => 2, 'product_id' => product.prefixed_id)
  end
end
