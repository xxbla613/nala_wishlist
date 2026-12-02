# Nala Wishlist 0.1.3

独立可安装的 Spree 6.0.7 收藏扩展。源自 spree6 的收藏功能，迁入 spree7 并拆成 Rails engine、Dashboard npm 与 Storefront npm。未包含旧评论或旧联盟接口。

- `backend/`：`spree_nala_wishlist` gem；复用 Spree 原生 Wishlist/WishlistItem、店铺、客户、商品、权限和当前 Market 定价。仅游客收藏、只读分享及分享渠道设置新增三张扩展表。
- `packages/dashboard/`：`nala-wishlist-dashboard`，自动发现，后台收藏排行/搜索/分页/分享渠道设置，中英翻译与心形菜单图标。
- `packages/storefront/`：`nala-wishlist-storefront`，公开 DTO、分享 URL 工具、Server Action 工厂。宿主注入当前 SDK/身份/locale，无旧目录或兄弟插件私有导入。
- `dist/`：实际安装的 0.1.3 gem 与两个 tgz。打包不代表发布 npm/RubyGems。

功能：游客收藏、登录合并、跨设备账号收藏、商品心形按钮、收藏列表/移除/快速加入购物车、只读分享。商品详情和价格实时来自 Spree；无价格/库存时不可购买，收藏仍可用。游客令牌仅在 httpOnly cookie 中保存，数据库存 SHA256，180 天到期，最多200件商品。

## 安装

本项目命令在 Spree 项目根目录执行（WSL Node v22）。将 gem 放入 `server/vendor/cache/`，Gemfile 添加 `gem 'spree_nala_wishlist', '0.1.3'`，然后：

```sh
npx spree exec bundle install
npx spree generate spree_nala_wishlist:install
npx spree migrate
npx spree restart
```

安装生成器可重复执行，只复制三项扩展迁移；原生 wishlist 表由 Spree 管理。后台安装 `dist/nala-wishlist-dashboard-0.1.3.tgz`，保留原生自动发现，不编辑宿主 plugins.ts。要求 `@spree/dashboard-core`/`-ui`/`admin-sdk` >=6.0.7 <6.1、React19。后台权限 `read_wishlist`/`write_wishlist`，按需分配给员工角色；不要扩大原有角色权限。

店面安装 `dist/nala-wishlist-storefront-0.1.3.tgz`，Next16.4.6/SDK6.0.7。加入 transpilePackages；`src/lib/data/wishlist.ts` 是可信适配器，调用公开 `createWishlistActions`。主题专用 React 组件/Context/路由位于宿主 `apps/storefront/src/`，需要连同本次 UI 源码部署，npm 服务包不包含完整商店主题。游客首次收藏由 Server Action 写 cookie；登录后 Context 触发合并并隔离会话切换的过期响应。

## 运行与隐私

`wishlist:purge_expired` 仅清理到期游客条目。宿主 `server/config/recurring.yml` 已使用原生 Solid Queue recurring command，每天04:30运行（服务时区）。上线需运行 scheduler/worker，手工运维可用 `npx spree exec bin/rake wishlist:purge_expired`。

分享链接是持有者可读的当前列表，不含客户身份信息；登录合并后原游客链接继续跟随该账号列表。分享渠道开关只隐藏渠道，不撤销已有链接。不要将分享令牌发到公开分析日志。没有本次需求之外的分享撤销/到期机制。游客 cookie/分享令牌不可当作客户登录令牌。

停用时移除 Dashboard依赖和店面挂载，停止 recurring，再移除 gem。保留原生/扩展历史数据，不自动删表或客户收藏。与 Review/OpenPromoter/忠诚度无强制依赖。

## 验证与交付

`tools/test-backend.py` 在专用 `nala_wishlist_test` 数据库运行 request/service/OpenAPI specs；测试数据库必须隔离，禁止重置开发数据库。`tools/verify-packages.py` 对实际 tgz 在独立临时宿主验证安装、发现、路由和构建。具体本次验证见根 README 引用的迁移记录与 `artifacts/commerce-plugins/wishlist-0.1.3/`。

上线一并上传 `plugins/nala-wishlist/`、server Gemfile/lock/vendor/cache/三项迁移/recurring，以及两个 apps 的 manifests/locks 与店面 UI/public/messages/next.config。保留目标环境原生 Spree 密钥，另配 `STRAPI_API_URL` 指向既有 Strapi，不复制开发 .env、缓存、node_modules 或数据库。


## 0.2.0 · 2026-11-29 商品展示提示

心愿清单菜单新增「销量展示」(/wishlist/sales)、「浏览人数展示」(/wishlist/viewers)，分别管理总开关、单商品开关、虚拟基数和按范围随机生成。新装总开关默认关闭；不自动生成虚拟数据，不修改收藏或评论设置。全部功能属于本独立插件，不依赖旧评论、联盟、忠诚度。

前台直接复用 spree6 商品页的火焰销量和眼睛浏览人数模板，主题令牌和中英翻译沿用宿主。模板已随本次 spree7 UI 改动接线，通用 ProductActivityProvider/useProductActivity 与 Server Action 工厂随 storefront npm 分发；不会回退到固定 37/23。正常页面加载后异步读取，关闭、无销量或失败时隐藏对应提示。

展示销量 = 固定虚拟基数 + 所选渠道最近24小时 completed_at 原生 placed 订单的商品件数，付款状态 paid/overcharged/partially_refunded；取消、全额退款排除，部分退款不按金额猜测退货件数。统计每次心跳请求重新计算，后台销量表每分钟刷新。浏览数 = 固定虚拟人数 + 当前商品/渠道最近90秒独立浏览器，30秒心跳，可见商品区与页面才续期；同浏览器多标签去重，跨浏览器/设备不等同于独立自然人。访客令牌独立24小时 httpOnly cookie，数据库只存 SHA256，不关联客户/IP/浏览历史。旧会话在心跳和每日 wishlist:purge_expired 清理。

新增1个增量迁移（总计4个扩展迁移）：两个全局布尔设置、商品展示配置表和短期访客表。原生Wishlist表不变。升级安装0.2.0 gem/tgz，重复运行安装生成器、spree migrate、重启API和现有Dashboard dev（新增文件路由需要重新发现）；生产重建镜像。权限继续 read_wishlist/write_wishlist，勿自动扩大现有员工权限。虚拟基数店铺/商品级，真实统计渠道隔离，无币种金额或换汇。停用保留展示设置，短期访客可按维护任务清理。
