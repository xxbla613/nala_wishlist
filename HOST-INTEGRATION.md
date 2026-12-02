# 宿主接入

## 身份与收藏

Storefront公开入口 `nala-wishlist-storefront/server` 提供createWishlistActions。可信服务端注入当前getClient/getAccessToken/getLocaleOptions/withAuthRefresh；将返回函数包装为独立async Server Actions。示例见examples/spree7-storefront/src/lib/data/wishlist.ts。

WishlistProvider位于原生AuthProvider下；账户会话revision隔离账号切换后的旧响应。游客令牌由Server Action通过httpOnly cookie管理，登录后合并。不能把游客令牌当客户登录令牌。共享列表读取不转发拥有者客户身份。

主题WishlistButton/Link/Page/Row/Share使用这些公开接口。当前商品详情已收藏和hover共用主题状态，图标/加载动画保存在examples；账号页面与商品卡共用WishlistContext。

## 商品活动提示

从nala-wishlist-storefront/activity导入ProductActivityProvider/useProductActivity，注入原生productId、店铺/渠道/地区/语言contextKey及服务端getProductActivity。示例ProductDemoSignals包含火焰销量和眼睛浏览数，不能回退到固定37/23。

销量是配置虚拟基数+渠道最近24小时符合付款状态的placed订单件数；浏览数是配置虚拟基数+商品/渠道90秒内独立浏览器活跃数。独立浏览器不等于自然人数，部分退款不按金额推算退货件数。30秒可见性心跳、切换/卸载清理由公开Provider实现。

## 共享宿主能力

examples只保存心愿清单相关文件及主题参考，AuthContext、QuickAddContext、ProductImage、formatMoney、路由/SDK助手、其他共享UI和Strapi服务类型由宿主提供。不要把整个商城复制进插件，也不要从可安装包反向导入examples或宿主私有代码。使用目标宿主主题tokens与语言配置。

后台独立包自动发现。周期任务/权限/安装遵循DEPLOYMENT。运行命令必须位于Spree宿主根目录，通过Spree CLI。
