require 'rails_helper'
RSpec.describe 'Wishlist product displays', type: :request do
  let(:store) { create(:store) }
  let(:product) { create(:product, store: store) }
  let(:key) { create(:api_key, store: store) }
  let(:reader) { create(:api_key, :secret, store: store, scopes: ['read_wishlist']) }
  let(:writer) { create(:api_key, :secret, store: store, scopes: ['write_wishlist']) }
  let(:headers) { {'X-Spree-Api-Key'=>key.plaintext_token,'X-Spree-Wishlist-Activity'=>'a'*64} }
  def data = JSON.parse(response.body)['data']
  def activity(h = headers, id = product.prefixed_id)
    post '/api/v3/store/wishlist/activity', params: {product_id: id}, headers: h, as: :json
  end
  def display(kind, quantity, **options)
    Spree::WishlistPlugin::ProductDisplay.create!(store: store, product: product, kind: kind, virtual_quantity: quantity, **options)
  end
  it 'starts hidden and writes no heartbeat while off' do
    activity
    expect(response).to have_http_status(:ok),response.body
    expect(data).to include('sales'=>nil,'viewers'=>nil)
    expect(Spree::WishlistPlugin::ViewerSession.count).to eq(0)
    expect(response.headers['Cache-Control']).to include('no-store')
  end
  it 'adds virtual viewers, deduplicates heartbeats and expires browsers after 90 seconds' do
    Spree::WishlistPlugin::Setting.create!(store: store, viewers_enabled: true)
    display('viewers',12)
    2.times { activity; expect(response).to have_http_status(:ok),response.body }
    expect(data['viewers']).to eq(13)
    expect(response.body).not_to include('visitor_digest','virtual_quantity')
    activity(headers.merge('X-Spree-Wishlist-Activity'=>'b'*64))
    expect(data['viewers']).to eq(14)
    travel 91.seconds do
      activity
      expect(data['viewers']).to eq(13)
      expect(Spree::WishlistPlugin::ViewerSession.count).to eq(1)
    end
  end
  it 'hides disabled products and rejects invalid identities and unavailable/foreign products' do
    Spree::WishlistPlugin::Setting.create!(store: store, viewers_enabled: true)
    activity(headers.except('X-Spree-Wishlist-Activity'))
    expect(response).to have_http_status(:unprocessable_content),response.body
    config=display('viewers',23,enabled:false)
    activity
    expect(data['viewers']).to be_nil
    expect(Spree::WishlistPlugin::ViewerSession.count).to eq(0)
    config.update!(enabled:true)
    other=create(:product,store:create(:store))
    activity(headers,other.prefixed_id)
    expect(response).to have_http_status(:not_found)
    product.update!(status:'draft')
    activity
    expect(response).to have_http_status(:not_found)
  end
  it 'requires an API key and wishlist write scope for every admin mutation' do
    activity({})
    expect(response).to have_http_status(:unauthorized)
    ['generate','settings',product.prefixed_id].each do |action|
      method=action=='generate' ? :post : :patch
      public_send(method,"/api/v3/admin/wishlist/displays/sales/#{action}",params:{enabled:true,virtual_quantity:50},headers:{'X-Spree-Api-Key'=>reader.plaintext_token},as: :json)
      expect(response).to have_http_status(:forbidden),response.body
    end
  end
  it 'generates stable ranges while preserving product switches and isolates stores' do
    record=display('sales',2,enabled:false)
    post '/api/v3/admin/wishlist/displays/sales/generate', params:{target:'selected',product_ids:[product.prefixed_id],minimum:37,maximum:37},headers:{'X-Spree-Api-Key'=>writer.plaintext_token},as: :json
    expect(response).to have_http_status(:ok),response.body
    expect(data['affected']).to eq(1)
    expect(record.reload).to have_attributes(virtual_quantity:37,enabled:false)
    get '/api/v3/admin/wishlist/displays/sales',headers:{'X-Spree-Api-Key'=>reader.plaintext_token}
    expect(response).to have_http_status(:ok),response.body
    expect(data.first).to include('virtual_quantity'=>37,'enabled'=>false,'display_quantity'=>37)
    other=create(:product,store:create(:store))
    patch "/api/v3/admin/wishlist/displays/sales/#{other.prefixed_id}",params:{enabled:true,virtual_quantity:3},headers:{'X-Spree-Api-Key'=>writer.plaintext_token},as: :json
    expect(response).to have_http_status(:not_found)
  end
  it 'validates ranges, quantities, booleans and kind without partial writes' do
    post '/api/v3/admin/wishlist/displays/sales/generate', params:{target:'all',minimum:40,maximum:10},headers:{'X-Spree-Api-Key'=>writer.plaintext_token},as: :json
    expect(response).to have_http_status(:unprocessable_content),response.body
    patch "/api/v3/admin/wishlist/displays/sales/#{product.prefixed_id}",params:{enabled:'true',virtual_quantity:1.5},headers:{'X-Spree-Api-Key'=>writer.plaintext_token},as: :json
    expect(response).to have_http_status(:unprocessable_content),response.body
    get '/api/v3/admin/wishlist/displays/arbitrary',headers:{'X-Spree-Api-Key'=>reader.plaintext_token}
    expect(response).to have_http_status(:not_found)
    expect(Spree::WishlistPlugin::ProductDisplay.count).to eq(0)
  end
  it 'allows global toggles and per-product edits without altering sharing' do
    patch '/api/v3/admin/wishlist/displays/sales/settings',params:{enabled:true},headers:{'X-Spree-Api-Key'=>writer.plaintext_token},as: :json
    expect(response).to have_http_status(:ok),response.body
    patch "/api/v3/admin/wishlist/displays/sales/#{product.prefixed_id}",params:{enabled:true,virtual_quantity:37},headers:{'X-Spree-Api-Key'=>writer.plaintext_token},as: :json
    expect(response).to have_http_status(:ok),response.body
    activity
    expect(data['sales']).to eq(37)
    expect(Spree::WishlistPlugin::Setting.for(store).share_platforms.values).to all(be(true))
  end
  it 'counts native sold units by channel/time/payment and excludes cancellations/full refunds' do
    travel_to Time.current.change(usec:0) do
      channel=store.default_channel
      order=create(:completed_order_with_totals,store:store,channel:channel)
      order.line_items.destroy_all
      create(:line_item,order:order,variant:product.default_variant,quantity:3)
      order.update_columns(completed_at:1.hour.ago,payment_status:'paid')
      read=-> {Spree::WishlistPlugin::ProductActivity.actual(store:store,channel:channel,product_ids:[product.id],kind:'sales')[product.id].to_i}
      expect(read.call).to eq(3)
      order.update_columns(payment_status:'partially_refunded');expect(read.call).to eq(3)
      order.update_columns(payment_status:'refunded');expect(read.call).to eq(0)
      order.update_columns(payment_status:'paid',completed_at:25.hours.ago);expect(read.call).to eq(0)
      order.update_columns(completed_at:1.hour.ago,status:'canceled');expect(read.call).to eq(0)
      other_channel=create(:channel,store:store)
      order.update_columns(status:'placed',channel_id:other_channel.id);expect(read.call).to eq(0)
    end
  end
end
