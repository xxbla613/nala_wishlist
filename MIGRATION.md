# spree6 → spree7 前台 UI 与收藏插件迁移验收（2026-11-28）

目标：`/home/woshi123/spree7`。来源：`spree6/apps/storefront`；少量未耦合的展示组件参考旧 `apps/store`。spree7 是当前主程序。旧目录保持原样。

## 迁入范围

迁入首页、导航/页脚、字体/图标/图片、商品列表/详情、快速加购、购物车展示、账号展示和多语言文案。现有 Strapi 继续提供菜单、首页与商品页展示内容，仅迁入读取代码和 `STRAPI_API_URL` 配置，没有迁入其后端或数据。

收藏包含前台与后端，新增独立 `plugins/nala-wishlist/`，最终安装版本 0.1.3。后台使用自动发现，心愿清单心形菜单、收藏排行、分享设置；无宿主 plugins.ts 专用页面。后端复用原生客户 Wishlist/WishlistItem，只为游客/只读分享/设置添加三张扩展表。商品/客户/订单/支付不重建。

旧评论/旧联盟接口与逻辑未迁入。现有 `nala-review` 0.42.1 与 `nala-openpromoter` 0.1.0 保留。评论详情挂载仍用当前插件。原生 Market/locale、SDK身份、付款、结账和购物车业务继续使用 spree7 实现；旧主题经 useThemeCart 薄适配器调用当前动作。

## 复用与改动边界

- 已有能力：原生 Store API/SDK、客户JWT/刷新、Cart/Checkout上下文、商品定价/库存、后台权限/自动发现、Solid Queue。
- 新增能力：游客收藏、账号合并、分享、统计及主题UI，分别归属收藏 engine/npm 和宿主主题展示。
- 原67项集成文件校验，仅两处有意变化：AuthContext 加会话 revision 守卫避免登录/退出后的陈旧收藏响应；next.config 的 transpilePackages 加收藏包。既有 lib/spree、cart/payment/customer动作、Cart/Checkout/Store上下文、app/api 保持校验一致。
- 根 Market布局仅挂收藏/快速加购UI provider，保留原生地区守卫和OpenPromoterTracking；商品页保留当前评论插件，并挂Strapi服务说明、关联商品/最近浏览。
- 未迁入虚构销量/实时浏览人数/无对应后端的免邮进度、旧购物车换规格接口。最近浏览与快速加购使用当前商品Server Actions。

## 已完成验证

- 收藏后端37项request/service/OpenAPI测试通过，专用 `nala_wishlist_test` 数据库；没有重置开发库。
- 前台本轮31个文件、180项测试通过（CMS/主题/收藏及现有购物车、付款、客户和Auth回归）。并非整个仓库全套测试。
- 前台类型检查、生产构建、五语言key一致性、264个改动文件Biome检查通过。
- 后台宿主类型检查/构建通过；最终0.1.3实际tgz在无兄弟插件的隔离宿主自动发现路由、构建和类型检查通过。正式宿主全量重启后确认使用新包路由。
- 实际gem的26个文件与源码一致；隔离Gemfile不加载Review/OpenPromoter/忠诚度/旧联盟，eager boot、权限、路由、OpenAPI可用。安装生成器重复执行仍仅三项扩展迁移。
- 浏览器桌面/390px手机检查：商品收藏保存、刷新持久化、列表读取、移除后空状态；后台中文排行与分享设置、心形菜单。仅使用测试游客收藏，已移除；未创建用户/订单/付款或向社交平台发送分享。
- `artifacts/commerce-plugins/wishlist-0.1.3/` 保存安装、构建、测试日志、实际文件清单和SHA256；不含开发请求日志或密钥。

## 上服务器时

1. 上传主程序源码、`apps/storefront/{src,public,messages}` 与其配置/manifest/lock、`plugins/nala-wishlist/`、Dashboard manifest/lock、`server/Gemfile`/lock、`server/vendor/cache`、三项迁移和recurring.yml。不要只上传旧版dist。
2. 保留服务器自己的Spree密钥和数据库配置，另配 `STRAPI_API_URL` 为现有CMS地址；不复制开发 .env、node_modules、缓存或数据库。
3. 从项目根通过Spree CLI安装/迁移/构建。后台安装最终tgz自动发现，前台单独构建部署；当前API Dockerfile不负责打包Next.js店面。
4. 服务器重建API/worker镜像；Dockerfile已含ffmpeg/ffprobe与本地gem/tgz构建入口。此轮未重新验收生产镜像或部署服务器，不能仅重启旧镜像代替重建。
5. Solid Queue原生recurring已在production/development绑定每日04:30 `wishlist:purge_expired`；生产必须运行scheduler/worker。仅清理到期游客收藏，账号数据不删。

CMS仍含旧演示横幅/菜单目标/商品关联和服务承诺，未改其内容；上线前由运营在现有Strapi核对。GHS地区若原生商品没有GHS价格，会显示不可购买；这是当前目录定价，未迁移旧商品/价格或自动换汇。分享链接是持有即只读访问的当前列表，分享开关不撤销既有链接，详见插件README。

回退：完整前台与配置备份保存在本机私有 `/home/woshi123/.local/share/spree7-ui-migration/before/`；该目录不是发布材料。


## 0.2.0 · 2026-11-29 商品展示提示

心愿清单菜单新增「销量展示」(/wishlist/sales)、「浏览人数展示」(/wishlist/viewers)，分别管理总开关、单商品开关、虚拟基数和按范围随机生成。新装总开关默认关闭；不自动生成虚拟数据，不修改收藏或评论设置。全部功能属于本独立插件，不依赖旧评论、联盟、忠诚度。

前台直接复用 spree6 商品页的火焰销量和眼睛浏览人数模板，主题令牌和中英翻译沿用宿主。模板已随本次 spree7 UI 改动接线，通用 ProductActivityProvider/useProductActivity 与 Server Action 工厂随 storefront npm 分发；不会回退到固定 37/23。正常页面加载后异步读取，关闭、无销量或失败时隐藏对应提示。

展示销量 = 固定虚拟基数 + 所选渠道最近24小时 completed_at 原生 placed 订单的商品件数，付款状态 paid/overcharged/partially_refunded；取消、全额退款排除，部分退款不按金额猜测退货件数。统计每次心跳请求重新计算，后台销量表每分钟刷新。浏览数 = 固定虚拟人数 + 当前商品/渠道最近90秒独立浏览器，30秒心跳，可见商品区与页面才续期；同浏览器多标签去重，跨浏览器/设备不等同于独立自然人。访客令牌独立24小时 httpOnly cookie，数据库只存 SHA256，不关联客户/IP/浏览历史。旧会话在心跳和每日 wishlist:purge_expired 清理。

新增1个增量迁移（总计4个扩展迁移）：两个全局布尔设置、商品展示配置表和短期访客表。原生Wishlist表不变。升级安装0.2.0 gem/tgz，重复运行安装生成器、spree migrate、重启API和现有Dashboard dev（新增文件路由需要重新发现）；生产重建镜像。权限继续 read_wishlist/write_wishlist，勿自动扩大现有员工权限。虚拟基数店铺/商品级，真实统计渠道隔离，无币种金额或换汇。停用保留展示设置，短期访客可按维护任务清理。
