require 'rails/generators'
require 'rails/generators/active_record'
module SpreeNalaWishlist
  module Generators
    class InstallGenerator < Rails::Generators::Base
      desc 'Install wishlist extension migrations without replacing native customer wishlists.'
      def copy_migrations
        ActiveRecord::Migration.copy(File.join(destination_root, 'db/migrate'),
          { 'spree_nala_wishlist' => SpreeNalaWishlist::Engine.paths['db/migrate'].existent.first })
      end
    end
  end
end
