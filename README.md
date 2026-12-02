# Nala Wishlist

可独立安装的 Spree 心愿清单插件，当前版本 **0.2.0**，保存于2026-12-02。

| 组件 | 版本 | 源码 |
| --- | --- | --- |
| Rails engine gem | 0.2.0 | `backend/` |
| Dashboard npm插件 | 0.2.0 | `packages/dashboard/` |
| Storefront SDK/服务端/活动组件 | 0.2.0 | `packages/storefront/` |

最新三份安装包位于 [`dist/`](dist/)，校验和见 [`dist/SHA256SUMS`](dist/SHA256SUMS)。不发布到npm/RubyGems，不包含完整商城、数据库或开发密钥。

## 功能

- 复用Spree原生Wishlist/WishlistItem、客户、商品、店铺、权限及Market价格。
- 游客收藏、登录合并、跨设备账号收藏、商品收藏按钮、列表/移除/快速加购、只读分享。
- 后台收藏排行、搜索、分页、分享渠道设置及心形导航。
- 商品销量/浏览人数显示设置：全局与商品开关、虚拟基数、按范围随机生成；实际销售/短期访客统计按渠道隔离。
- 可安装的Storefront包提供公开DTO、分享工具、Server Action工厂及ProductActivityProvider。

主题专用心愿清单UI原本位于商城宿主，已作为 [`examples/spree7-storefront/`](examples/spree7-storefront/) 保存，包括当前按钮/动画、列表、分享、路由、主题token和最小适配器参考。它不是完整Next.js应用，也不是npm包的隐式运行依赖。

## 安装和开发

- [部署说明](DEPLOYMENT.md)：当前0.2.0安装步骤。
- [宿主接入](HOST-INTEGRATION.md)：Next.js身份、主题与任务接线。
- [源码快照](REPOSITORY-SNAPSHOT.md)、[迁移记录](MIGRATION.md)、[历史说明](DEVELOPMENT-HISTORY.md)。

兼容Spree >=6.0.7,<6.1、Next16.4、React19，完整依赖见各manifest/gemspec。插件共4项扩展迁移，不复制或重建Spree原生Wishlist表；与评论、忠诚度、OpenPromoter无强制依赖。

源码应放入兼容Spree宿主的 `plugins/nala-wishlist/`。Rails/数据库命令通过宿主Spree CLI，工具脚本通常依赖宿主server/apps/artifacts目录。不要从此仓库直接启动完整商城或对生产运行开发数据测试。

此上传仅备份代码，不暂停开发、不卸载插件、不改变商城收藏/显示开关或数据。
