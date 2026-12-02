class AddWishlistProductActivity < ActiveRecord::Migration[8.1]
  def change
    add_column :spree_wishlist_settings, :sales_enabled, :boolean, null: false, default: false
    add_column :spree_wishlist_settings, :viewers_enabled, :boolean, null: false, default: false
    create_table :spree_wishlist_product_displays do |t|
      t.references :store, null: false
      t.references :product, null: false
      t.string :kind, null: false
      t.integer :virtual_quantity, null: false, default: 0
      t.boolean :enabled, null: false, default: true
      t.timestamps
    end
    add_index :spree_wishlist_product_displays, [:store_id, :product_id, :kind], unique: true, name: 'idx_wishlist_display_product_kind'
    create_table :spree_wishlist_viewer_sessions do |t|
      t.references :store, null: false
      t.references :channel, null: false
      t.references :product, null: false
      t.string :visitor_digest, null: false, limit: 64
      t.datetime :last_seen_at, null: false
    end
    add_index :spree_wishlist_viewer_sessions, [:store_id, :channel_id, :product_id, :visitor_digest], unique: true, name: 'idx_wishlist_viewer_identity'
    add_index :spree_wishlist_viewer_sessions, [:store_id, :last_seen_at], name: 'idx_wishlist_viewer_expiry'
    add_check_constraint :spree_wishlist_product_displays, "kind IN ('sales', 'viewers') AND virtual_quantity BETWEEN 0 AND 1000000", name: 'wishlist_display_valid'
  end
end
