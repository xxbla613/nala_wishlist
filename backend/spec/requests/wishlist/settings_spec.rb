require 'rails_helper'

RSpec.describe 'Wishlist sharing settings', type: :request do
  let(:store) { create(:store) }
  let(:public_key) { create(:api_key, store: store) }
  let(:read_key) { create(:api_key, :secret, store: store, scopes: ['read_wishlist']) }
  let(:write_key) { create(:api_key, :secret, store: store, scopes: ['write_wishlist']) }
  let(:read_headers) { { 'X-Spree-Api-Key' => read_key.plaintext_token } }
  let(:write_headers) { { 'X-Spree-Api-Key' => write_key.plaintext_token } }
  let(:public_headers) { { 'X-Spree-Api-Key' => public_key.plaintext_token } }

  def platforms
    JSON.parse(response.body).dig('data', 'share_platforms')
  end

  it 'returns all thirteen defaults without creating a record or requiring visitor identity' do
    expect do
      get '/api/v3/store/wishlist/config', headers: public_headers
    end.not_to change(Spree::WishlistPlugin::Setting, :count)
    expect(response).to have_http_status(:ok), response.body
    expect(platforms).to eq(Spree::WishlistPlugin::Setting::DEFAULTS)
    expect(platforms.size).to eq(13)
    expect(response.headers['Cache-Control']).to include('no-store')
    get '/api/v3/admin/wishlist/settings', headers: read_headers
    expect(response).to have_http_status(:ok), response.body
    expect(platforms).to eq(Spree::WishlistPlugin::Setting::DEFAULTS)
  end

  it 'preserves false and merges partial updates, exposing them to the storefront' do
    patch '/api/v3/admin/wishlist/settings', params: { share_platforms: { facebook: false } }, headers: write_headers, as: :json
    expect(response).to have_http_status(:ok), response.body
    expect(platforms).to include('facebook' => false, 'telegram' => true)
    patch '/api/v3/admin/wishlist/settings', params: { share_platforms: { link: false } }, headers: write_headers, as: :json
    expect(response).to have_http_status(:ok), response.body
    expect(platforms).to include('facebook' => false, 'link' => false, 'email' => true)
    get '/api/v3/store/wishlist/config', headers: public_headers
    expect(platforms).to include('facebook' => false, 'link' => false)
  end

  it 'requires authentication and wishlist read/write scopes' do
    get '/api/v3/admin/wishlist/settings'
    expect(response).to have_http_status(:unauthorized)
    wrong = create(:api_key, :secret, store: store, scopes: ['read_products'])
    get '/api/v3/admin/wishlist/settings', headers: { 'X-Spree-Api-Key' => wrong.plaintext_token }
    expect(response).to have_http_status(:forbidden)
    patch '/api/v3/admin/wishlist/settings', params: { share_platforms: { link: false } }, headers: read_headers, as: :json
    expect(response).to have_http_status(:forbidden)
    expect(Spree::WishlistPlugin::Setting.for(store).share_platforms['link']).to be(true)
  end

  it 'isolates settings by store and supports disabling every icon' do
    all_off = Spree::WishlistPlugin::Setting::SHARE_PLATFORMS.index_with(false)
    patch '/api/v3/admin/wishlist/settings', params: { share_platforms: all_off }, headers: write_headers, as: :json
    expect(response).to have_http_status(:ok), response.body
    get '/api/v3/store/wishlist/config', headers: public_headers
    expect(platforms).to eq(all_off)
    other_key = create(:api_key, store: create(:store))
    get '/api/v3/store/wishlist/config', headers: { 'X-Spree-Api-Key' => other_key.plaintext_token }
    expect(platforms).to eq(Spree::WishlistPlugin::Setting::DEFAULTS)
  end

  it 'rejects unsupported names, non-boolean values and malformed payloads without changing settings' do
    record = Spree::WishlistPlugin::Setting.create!(store: store, share_platforms: { 'facebook' => false })
    [{}, { share_platforms: nil }, { share_platforms: [] }, { share_platforms: { unknown: true } },
     { share_platforms: { facebook: 'false' } }, { share_platforms: { facebook: 1 } },
     { share_platforms: { facebook: [false] } }, { share_platforms: { facebook: { enabled: false } } }].each do |body|
      patch '/api/v3/admin/wishlist/settings', params: body, headers: write_headers, as: :json
      expect(response).to have_http_status(:unprocessable_content), response.body
      expect(record.reload.share_platforms).to eq(Spree::WishlistPlugin::Setting::DEFAULTS.merge('facebook' => false))
    end
  end
end
