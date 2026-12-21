# 项目架构

本站使用 Next.js App Router。以角色详情页为例，[页面](../src/app/%28main%29/characters/%5BcharacterId%5D/page.tsx)在服务端读取已发布的角色资料，再交给[角色模块](../src/features/characters/)展示。进入编辑模式后，用户修改的是本地草稿。

## 改动从哪里入手

| 要改什么         | 代码入口                                                                                                                                     |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 页面、路由或接口 | [src/app](../src/app/) 组织页面，[api](../src/app/api/) 接收请求                                                                             |
| 某项功能         | [src/features](../src/features/) 按业务组织组件、数据和逻辑，跨功能复用的组件放在 [src/components](../src/components/)                       |
| 游戏资料         | 各功能的 `data/` 和 [src/data](../src/data/) 提供基线，[数据源清单](../src/lib/gameData/published/canonicalSources.ts)列出各类数据的构建入口 |
| 编辑和发布       | [src/lib/edit](../src/lib/edit/) 管理草稿，[src/lib/gameData](../src/lib/gameData/) 校验提交并生成公开数据                                   |
| 数据库           | [Supabase 客户端](../src/lib/supabase/)区分运行环境和权限，表结构和数据库函数由[迁移](../supabase/migrations/)维护                           |

## 公开页面读到什么

**公开游戏数据 = 仓库基线 + 按顺序应用的公开改动。** [公开查询](../src/lib/gameData/publicActionQueries.ts)按 `game_data_actions.is_public` 筛选。直接导入基线会漏掉尚未归档的线上修改。

- 读取单个条目用 [`getPublishedEntityRouteReadModel`](../src/lib/gameData/published/routeSelectors.ts)，读取一类数据用 [`getPublishedDomainReadModel`](../src/lib/gameData/published/publishedSnapshot.ts)。
- 角色详情等还要展示反向引用的页面，用 [`getPublishedReferenceRoute`](../src/lib/gameData/published/referenceRoute.ts) 一起读取条目和引用。
- 同一页面读取多类数据时，用 `getPublishedDomainsReadModel` 共享一份改动快照，并登记各类数据的版本。参见[关系页](../src/app/%28main%29/relations/page.tsx)和 [`PublishedRevisionBoundary`](../src/components/PublishedRevisionBoundary.tsx)。

## 一次编辑如何生效

1. **编辑**。功能组件通过[编辑钩子](../src/hooks/useEditableGameData.ts)或 [`EditSession`](../src/lib/edit/editSession.ts) 修改草稿。会话内部用 `localStorage` 保存草稿历史，用 `sessionStorage` 支持同一标签页刷新后恢复提交。
2. **提交**。[服务端](../src/lib/gameData/submission.ts)校验权限和改动内容，通过数据库函数原子写入。若无法确认提交结果，保留草稿，重试时沿用原接口、请求体和 `Idempotency-Key`。
3. **发布**。根据权限和提交方式，改动可能先审核再公开，也可能自动公开后仍待复核。[公开或撤销改动](../src/lib/gameData/trustedGameDataMutations.ts)会使相关公开缓存失效，无需重新部署代码。

维护者要把一批已批准的公开改动永久合入仓库基线时，才需要[归档并重新部署](operations/game-data-action-compaction.md)。

角色间的克制与合作关系在[角色关系归档](operations/game-data-action-compaction.md#角色关系归档)后只在共享关系文件保存一份正文。[构建器](../src/lib/dataManager.ts)从带有 `explicitPair` 标记的条目恢复双方共用的编辑路径，保留草稿旧值和显式标签。角色文件中的 `null` 表示明确删除，即使标签匹配也不再推荐这对关系。
