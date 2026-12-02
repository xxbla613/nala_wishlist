# 安装 Nala Wishlist 0.1.3

后端gem根：`backend/`；Dashboard/Storefront源分别在 `packages/dashboard` / `packages/storefront`。需要Spree >=6.0.7,<6.1、Next16.4、React19，复用现有Spree身份和币种。完整范围与限制见README/MIGRATION。

从主程序根操作，项目必须已eject：

1. 把 `dist/spree_nala_wishlist-0.1.3.gem` 放进 `server/vendor/cache/`，Gemfile添加 `gem 'spree_nala_wishlist', '0.1.3'`。
2. 执行 `npx spree exec bundle install --no-cache`、`npx spree generate spree_nala_wishlist:install`、`npx spree migrate`。生成器可重复，勿复制原生Wishlist迁移或旧评论/联盟源码。
3. Dashboard安装 `file:../../plugins/nala-wishlist/dist/nala-wishlist-dashboard-0.1.3.tgz`，运行自己的pnpm install/typecheck/build；保持虚拟插件自动发现，完整重启现有Spree dev会话以更新新增包的路由。无需编辑宿主plugins.ts。
4. Storefront安装相同相对路径的storefront tgz。next.config transpilePackages追加 `nala-wishlist-storefront`。本主题已包含Server Action适配器、WishlistContext、WishlistButton/Link/Page及分享路由；别的主题需通过包公开工厂接线，不导入本宿主私有源码。参考 `src/lib/data/wishlist.ts` 注入当前getClient/getAccessToken/getLocaleOptions/withAuthRefresh，并将factory返回函数包装为独立 async Server Actions。
5. 挂WishlistProvider到原生AuthProvider之下/主题上方。会话revision用于隔离账户切换的陈旧响应；不要替换主程序登录/付款逻辑。
6. 按现有 `server/config/recurring.yml` 用Solid Queue调度 `wishlist:purge_expired`（每日04:30），启动API/worker，生产重建镜像。不能直接复制node_modules。

后台权限 `read_wishlist` / `write_wishlist`，依赖Spree原生角色。商店隔离由当前store贯穿API与查询key。不开新数据库/客户/商品系统。

开发验收工具：`python3 plugins/nala-wishlist/tools/test-backend.py`（专用测试库）、`verify-backend.py`（隔离Gemfile/重复生成器/实际gem）、`verify-packages.py`（实际tgz隔离宿主）。工具内部只通过Spree CLI运行Rails。npm包源码发布，构建由消费宿主完成；未发布到远程注册表。

停用：先停recurring和主题挂载，移除npm/gem依赖并重启；保留历史表和原生账号收藏，勿自动删数据。分享开关只隐藏渠道，不撤销已有能力链接；用户退出登录也不会使已分享链接失效。


## 0.2.0 · 2026-11-29 商品展示提示

心愿清单菜单新增「销量展示」(/wishlist/sales)、「浏览人数展示」(/wishlist/viewers)，分别管理总开关、单商品开关、虚拟基数和按范围随机生成。新装总开关默认关闭；不自动生成虚拟数据，不修改收藏或评论设置。全部功能属于本独立插件，不依赖旧评论、联盟、忠诚度。

前台直接复用 spree6 商品页的火焰销量和眼睛浏览人数模板，主题令牌和中英翻译沿用宿主。模板已随本次 spree7 UI 改动接线，通用 ProductActivityProvider/useProductActivity 与 Server Action 工厂随 storefront npm 分发；不会回退到固定 37/23。正常页面加载后异步读取，关闭、无销量或失败时隐藏对应提示。

展示销量 = 固定虚拟基数 + 所选渠道最近24小时 completed_at 原生 placed 订单的商品件数，付款状态 paid/overcharged/partially_refunded；取消、全额退款排除，部分退款不按金额猜测退货件数。统计每次心跳请求重新计算，后台销量表每分钟刷新。浏览数 = 固定虚拟人数 + 当前商品/渠道最近90秒独立浏览器，30秒心跳，可见商品区与页面才续期；同浏览器多标签去重，跨浏览器/设备不等同于独立自然人。访客令牌独立24小时 httpOnly cookie，数据库只存 SHA256，不关联客户/IP/浏览历史。旧会话在心跳和每日 wishlist:purge_expired 清理。

新增1个增量迁移（总计4个扩展迁移）：两个全局布尔设置、商品展示配置表和短期访客表。原生Wishlist表不变。升级安装0.2.0 gem/tgz，重复运行安装生成器、spree migrate、重启API和现有Dashboard dev（新增文件路由需要重新发现）；生产重建镜像。权限继续 read_wishlist/write_wishlist，勿自动扩大现有员工权限。虚拟基数店铺/商品级，真实统计渠道隔离，无币种金额或换汇。停用保留展示设置，短期访客可按维护任务清理。

验收0.2.0：50后端+9收藏回归+7独立JS测试通过；宿主前后台类型/生产构建、实际tarball隔离安装/路由/构建，以及无兄弟插件gem启动/四迁移重复生成器均通过。前后台浏览器联调37销量/23虚拟+1实际访客成立；已将临时基数归零、总开关恢复关闭。实际包和源码校验见 artifacts/commerce-plugins/wishlist-0.2.0/release-verification.json。
