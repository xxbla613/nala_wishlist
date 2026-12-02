class CreateSpreeWishlistSettings < ActiveRecord::Migration[8.1]
  def change
    create_table :spree_wishlist_settings do |t|
      t.references :store, null: false, index: { unique: true }
      t.json :share_platforms, null: false, default: {}
      t.timestamps
    end
  end
end
