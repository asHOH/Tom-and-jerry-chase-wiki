# 文档索引

## 参与项目

- [本地开发](../README.md#-本地开发) · [项目架构与游戏数据流程](architecture.md) · [持续集成](../.github/workflows/README.md) · [报告安全问题](../SECURITY.md)
- [网站使用](../src/features/usages/articles/Use.mdx) · [编辑与投稿](../src/features/usages/articles/Edit.mdx) · [审核与管理](../src/features/usages/articles/Manage.mdx)
- [游戏机制文章](../src/features/mechanics/articles/) · [角色攻略](../src/app/%28main%29/docs/)

## 部署与维护

| 任务                       | 说明                                                                           |
| -------------------------- | ------------------------------------------------------------------------------ |
| 搭建或更新站点             | [首次部署](../DEPLOY.md) · [服务器维护与恢复](operations/server-deployment.md) |
| 更新数据库结构             | [Supabase 迁移](operations/supabase-migrations.md)                             |
| 将线上修改合入仓库基线     | [游戏数据归档](operations/game-data-action-compaction.md)                      |
| 恢复缺少原始上下文的旧提交 | [待审改动恢复](operations/pending-game-data-recovery.md)                       |
| 排查离线访问和页面缓存     | [离线浏览](operations/offline-browsing.md)                                     |
| 对接机器人                 | [AkariBot 用户查询接口](operations/akaribot-user-lookup.md)                    |

## 设计与历史

- [设计决策](decisions/)记录取舍和复核条件，参见[为何保留游戏数据回放](decisions/2026-09-30-game-data-workflow-direction.md)。
- [测量与审计报告](reports/)记录当时的环境和结果。[已完成的计划](archive/completed/)仅供追溯，日常操作请使用上方的维护手册。
