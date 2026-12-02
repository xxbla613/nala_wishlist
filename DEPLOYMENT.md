# 安装 Nala Wishlist 0.2.0

三个包均0.2.0，后端gem根目录backend/。宿主需Spree >=6.0.7,<6.1、Next16.4、React19，已源码化。插件是4项增量迁移，原生Wishlist表由Spree管理。

## 安装

1. 将dist/spree_nala_wishlist-0.2.0.gem放入宿主server/vendor/cache，在Gemfile声明 `gem 'spree_nala_wishlist', '0.2.0'`。
2. 从Spree宿主根目录通过CLI依次执行 `pnpm spree exec bundle install --no-cache`、`pnpm spree generate spree_nala_wishlist:install`、`pnpm spree migrate`、`pnpm spree restart`。已有数据不能重置或重复复制原生迁移。
3. 在Dashboard安装dist/nala-wishlist-dashboard-0.2.0.tgz，使用原生自动发现；构建/类型检查并重启现有CLI开发会话发现/wishlist、/wishlist/sales、/wishlist/viewers。不修改宿主plugins.ts承载插件页面。
4. 在Next.js Storefront安装dist/nala-wishlist-storefront-0.2.0.tgz，transpilePackages加入nala-wishlist-storefront。通过公开createWishlistActions注入宿主SDK、locale、可信身份，按HOST-INTEGRATION接线。
5. 主题专用组件参考examples/spree7-storefront；该目录依赖宿主提供的Auth/QuickAdd/共享UI等，不是完整商城。语言文件合并，不能覆盖；服务端cookie/JWT不传客户端。
6. 将清理任务 `wishlist:purge_expired` 合并到Solid Queue recurring（原项目每日04:30）；确保scheduler/worker运行。手动运维通过 `pnpm spree exec bin/rake wishlist:purge_expired`。不要直接docker compose。

## 配置和隐私

后台权限沿用read_wishlist/write_wishlist，勿自动扩大员工权限。商品销量/浏览人数全局开关新装默认关闭，不自动生成虚拟数据。统计口径见DEVELOPMENT-HISTORY的0.2.0部分。

游客令牌只保存在httpOnly cookie，数据库存哈希；分享是持有者可读的能力链接，不含客户身份。分享开关仅隐藏渠道，不撤销已有链接；退出登录也不撤销分享。不得把分享/游客令牌写入公开日志。

停用时先移除任务和主题挂载，再移除依赖重启，保留客户收藏及历史扩展数据，不自动删表。

## 验证

历史0.2.0验收包括50后端、9收藏回归、7独立JS测试，以及独立npm/gem安装、路由、构建、类型、四迁移重复生成器和浏览器检查。汇总在verification/release-verification.json；本次代码上传核对源码/安装包和远端哈希，未重新执行全套业务测试。更早部署记录在DEPLOYMENT-HISTORY.md。
