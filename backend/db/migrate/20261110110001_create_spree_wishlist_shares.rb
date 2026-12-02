class CreateSpreeWishlistShares < ActiveRecord::Migration[8.1]
  def change
    create_table :spree_wishlist_shares do |t|
      t.references :store, null: false
      t.references :customer
      t.string :visitor_digest
      t.string :token, null: false
      t.timestamps
    end
    add_index :spree_wishlist_shares, :token, unique: true
    add_index :spree_wishlist_shares, [:store_id, :visitor_digest], unique: true
  end
end
