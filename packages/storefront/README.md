Nala Wishlist typed DTOs, sharing URL helpers and server action factory. Hosts inject their current SDK, locale and authentication. Uses httpOnly visitor cookies and native customer JWTs; shared reads never forward owner credentials. No old host imports. Theme-specific storefront components bind to these actions.

Version 0.1.3. See plugin root README for installation, lifecycle and host binding. This package has no sibling plugin dependency.


0.2.0 新增商品销量/浏览人数展示能力。配套 spree_nala_wishlist 0.2.0；后台 /wishlist/sales 与 /wishlist/viewers；默认关闭。安装与统计口径见插件 DEPLOYMENT.md。

客户端从 nala-wishlist-storefront/activity 导入 ProductActivityProvider、useProductActivity；注入 productId、contextKey（店铺/渠道/地区/语言上下文）和公开 Server Action load。通过 createWishlistActions().getProductActivity(productId) 接口接线，返回 sales/viewers 数量或 null。Provider统一轮询、可见性暂停、卸载清理并隔离商品/地区切换后的过期响应。CSS/文案仍由消费主题提供；请勿把 Server Action 内的 cookie/token 交给浏览器。
