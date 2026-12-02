# Spree7主题接入参考

此目录保存当前商城心愿清单相关的主题源码，包括按钮/图标/动画、列表、分享、Context、Server Actions、路由、商品销量/浏览人数提示、语言片段和主题token。

它是宿主集成参考，**不是第四个可独立安装的插件包或完整商城**，不会被gem/npm包导入。`@/`指向消费主题，AuthContext、QuickAddContext、共享UI、SDK助手、Strapi服务类型等由宿主提供；这里没有复制其业务实现。theme.css和button.tsx保留当时主站主题共享样式，其他主题应按自身token接线，不需要全部覆盖。

恢复时按根HOST-INTEGRATION.md接入，勿把含方括号/括号的Next文件路由改名。messages是需要合并的字段片段，不能覆盖目标主题整个语言文件。public火焰SVG用于销量提示。原始版本见REPOSITORY-SNAPSHOT.md。
