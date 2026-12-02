class CreateSpreeWishlistGuestItems < ActiveRecord::Migration[8.1]
  def change
    create_table :spree_wishlist_guest_items do |t|
      t.references :store, null: false
      t.references :product, null: false
      t.references :variant, null: false
      t.string :visitor_digest, null: false
      t.datetime :expires_at, null: false
      t.timestamps
    end
    add_index :spree_wishlist_guest_items, [:store_id, :visitor_digest, :product_id], unique: true,
                                                                                      name: 'idx_wishlist_guest_product'
    add_index :spree_wishlist_guest_items, :expires_at
  end
end
