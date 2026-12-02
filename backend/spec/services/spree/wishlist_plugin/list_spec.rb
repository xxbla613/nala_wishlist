require 'rails_helper'

RSpec.describe Spree::WishlistPlugin::List do
  let(:store) { FactoryBot.create(:store) }
  let(:customer) { FactoryBot.create(:customer) }
  let(:product) { FactoryBot.create(:product, store: store) }
  let(:visitor) { 'c' * 64 }
  let(:guest) { described_class.new(store: store, customer: nil, visitor_token: visitor) }
  let(:account) { described_class.new(store: store, customer: customer, visitor_token: visitor) }

  it 'reads and removes a product across native customer lists without creating duplicates' do
    2.times do |i|
      list = customer.wishlists.create!(store: store, name: "List #{i}")
      list.wishlist_items.create!(variant: product.default_variant)
    end
    expect { account.add(product: product, variant: product.default_variant) }.not_to change(Spree::WishlistItem, :count)
    expect(account.items.size).to eq(2)
    account.remove(product_id: product.id)
    expect(account.items).to eq([])
  end

  it 'rolls back a full merge without deleting guest entries or partially saving products' do
    stub_const('Spree::WishlistPlugin::List::LIMIT', 1)
    second = FactoryBot.create(:product, store: store)
    account.add(product: second, variant: second.default_variant)
    guest.add(product: product, variant: product.default_variant)
    expect { account.merge(visible_products: store.products) }.to raise_error(ArgumentError, 'Wishlist is full')
    expect(guest.items.map(&:product_id)).to eq([product.id])
    expect(account.items.map { |item| item.variant.product_id }).to eq([second.id])
  end

  it 'accepts duplicate saves at the limit but rejects a different product' do
    stub_const('Spree::WishlistPlugin::List::LIMIT', 1)
    guest.add(product: product, variant: product.default_variant)
    expect { guest.add(product: product, variant: product.default_variant) }.not_to raise_error
    second = FactoryBot.create(:product, store: store)
    expect { guest.add(product: second, variant: second.default_variant) }.to raise_error(ArgumentError, 'Wishlist is full')
    expect(guest.items.size).to eq(1)
  end

  it 'leaves products outside the visible catalog out of the account merge' do
    guest.add(product: product, variant: product.default_variant)
    account.merge(visible_products: store.products.none)
    expect(account.items).to eq([])
    expect(guest.items.size).to eq(1)
  end
end
