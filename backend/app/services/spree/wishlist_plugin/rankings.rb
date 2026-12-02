module Spree
  module WishlistPlugin
    class Rankings
      def self.call(store:, page:, limit:, search:)
        customer_saves = Spree::WishlistItem.joins(:wishlist, :variant).
                         where(spree_wishlists: { store_id: store.id }).
                         where(spree_variants: { product_id: store.products.select(:id) }).
                         select("spree_variants.product_id AS product_id, 'customer:' || spree_wishlists.customer_id::text AS person, " \
                                "'customer' AS kind")
        guest_saves = GuestItem.for_store(store).active.where(product_id: store.products.select(:id)).
                      select("product_id, 'guest:' || visitor_digest AS person, 'guest' AS kind")
        # UNION deduplicates variants and multiple native lists for the same person/product.
        saves = "(#{customer_saves.to_sql} UNION #{guest_saves.to_sql}) saved"
        counts = "SELECT product_id, COUNT(*) AS wishlist_count, COUNT(*) FILTER (WHERE kind = 'customer') AS customer_count, " \
                 "COUNT(*) FILTER (WHERE kind = 'guest') AS guest_count FROM #{saves} GROUP BY product_id"
        scope = store.products.joins("INNER JOIN (#{counts}) wishlist_counts ON wishlist_counts.product_id = spree_products.id")
        summary = Spree.base_class.connection.select_one("SELECT COUNT(*) AS saves, COUNT(DISTINCT person) AS people, " \
                                                         "COUNT(DISTINCT product_id) AS products FROM #{saves}").transform_values(&:to_i)
        if search.present?
          term = "%#{Spree::Product.sanitize_sql_like(search.to_s.first(200))}%"
          scope = scope.where('spree_products.name ILIKE :term OR spree_products.slug ILIKE :term', term: term)
        end
        count = scope.count
        rows = scope.select('spree_products.*', 'wishlist_counts.wishlist_count',
                            'wishlist_counts.customer_count', 'wishlist_counts.guest_count').
               order(Arel.sql('wishlist_counts.wishlist_count DESC, spree_products.name ASC, spree_products.id ASC')).
               offset((page - 1) * limit).limit(limit)
        { data: rows.each_with_index.map do |product, index|
          { rank: ((page - 1) * limit) + index + 1, product_id: product.prefixed_id, name: product.name, slug: product.slug,
            wishlist_count: product[:wishlist_count].to_i, customer_count: product[:customer_count].to_i, guest_count: product[:guest_count].to_i }
        end,
          meta: { page: page, limit: limit, count: count, pages: (count.to_f / limit).ceil, summary: summary } }
      end
    end
  end
end
