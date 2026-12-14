# 服务器部署与维护手册

## 什么时候需要这份手册

本手册面向已经完成首次部署、需要维护自托管服务器的操作者。第一次启动站点请先阅读 [`DEPLOY.md`](../../DEPLOY.md)。

这里记录自动化部署脚本的恢复机制、高级健康检查、反向代理注意事项，以及 Cloudflare Tunnel 的本地管理方式。

## 自动化部署脚本

[`scripts/ops/deploy_server.sh`](../../scripts/ops/deploy_server.sh) 负责拉取代码、安装依赖、构建、切换 PM2 运行的版本，并验证健康状态和提交版本。[`scripts/ops/start_server.sh`](../../scripts/ops/start_server.sh) 加载发布目录的环境变量和 Node.js 版本，再运行 `npm start`。

下文的相对路径命令均在原仓库根目录执行。手动和自动部署成功切换后都会执行 `git reset --hard`，请事先保存已跟踪文件的本地修改。

### 构建和恢复

需要重新构建时，部署脚本先验证当前 pm2 进程、提交版本和构建输出，再在原仓库旁的 `Tom-and-jerry-chase-wiki.releases/` 中创建独立 Git worktree。候选版本有自己的源码、`node_modules`、`.next`、公共文件和 `.env.production`，安装依赖及构建期间不会停止或修改当前版本。

构建成功后，脚本保留上一版本，短暂停止并重新注册同名 pm2 进程，使其从候选目录启动。健康检查通过后才确认切换；日志的 `cutover_time` 记录切换至验证完成的耗时。这不是零停机部署，但停机窗口不再包含构建时间。没有变化时只验证当前版本，不重启进程。

依赖安装或构建失败时，脚本以非零状态退出，当前版本继续运行。启动或验证失败时，会直接从保留的上一版本目录启动，不需要重新构建或安装依赖。自动恢复也失败时保留目录供人工处理；不要把失败的候选构建当作已部署版本。

已有 pm2 进程必须从 `Tom-and-jerry-chase-wiki.releases/` 的直属发布目录运行；脚本会拒绝仍从原仓库运行的旧布局。成功切换后，原仓库更新至已部署提交，供后续部署和维护使用；pm2 从独立目录提供服务。原仓库中的旧 `.next` 不再代表线上产物。原仓库的 `.tmp/deploy/current` 与 `.tmp/deploy/previous` 分别指向当前版本和保留的上一版本。

每次部署在验证当前服务后、创建候选版本前，以及成功切换后，都会清理发布目录中已注册的过期 Git worktree，包括中断部署遗留的候选版本；无需重建的部署也会清理。清理保留 pm2 当前目录、`current`、`previous` 和本次候选版本，删除失败时输出警告，并在后续部署重试。`Tom-and-jerry-chase-wiki.releases/` 专用于部署版本，请将手工 worktree 放在其他位置；过期版本中的本地修改也会随目录一起删除。

发布目录和依赖缓存需要额外磁盘空间，复制时尽量使用文件系统的 reflink，不使用会联动修改文件内容的硬链接。不要手动移动或删除当前发布目录，也不要在发布目录内运行 `git pull`、`npm ci` 或构建命令。修改生产配置仍应编辑原仓库的 `.env.production` 后重新部署。

需要构建时，脚本在清理后、复制候选版本或安装项目依赖前检查发布目录所在文件系统，要求至少 **5 GiB 可用空间和 100,000 个空闲 inode**。不足时提前退出，保留当前服务；可用 `df -h /workspace/Tom-and-jerry-chase-wiki.releases`、`df -i /workspace/Tom-and-jerry-chase-wiki.releases` 和 `du -xhd1 /workspace/Tom-and-jerry-chase-wiki.releases` 排查，再清理其他占用或扩容。复用现有构建时跳过此检查。此门槛是当前发布规模的最低余量，无法保证构建峰值；构建期间会同时保留当前、回退及候选版本，版本或缓存增大后应重新评估容量。

部署脚本设置 `NEXT_CPU_COUNT=1`。自动堆上限会参考当前可用内存，按为运行中的站点和原生分配预留至少 1 GiB 余量来计算；连最低 768 MiB 堆上限都无法满足时，构建前退出。`NODE_MEMORY_LIMIT` 可显式覆盖传给 Node 的 V8 old-space 上限，它不限制整个构建的总内存。部署时仍应观察服务器峰值内存；空间不足时改用异机构建。

服务器构建继续跳过 TypeScript 检查。手动部署前应确认目标提交已通过 CI。为避免准备阶段重启其他应用，部署不再自动执行 `pm2 update`。PM2 daemon 升级应单独安排。并发部署由 `flock` 拒绝。

编辑器的“站内图片”列表读取构建生成的 `.site-images-index.json`，不再扫描线上图片目录。普通构建先优化图片，再生成索引，因此保留生成的 WebP/AVIF 选项；`build:skip-images` 只索引当前已有文件。索引随每个发布版本保留，Docker 镜像也会复制它，不能在部署后单独删除。`npm run dev` 会自动生成索引；开发期间增删图片后可运行 `npm run generate:site-images` 刷新列表，无需重启开发服务器。

无法从远程仓库拉取 `main` 时，脚本同样会以非零状态退出。原先只克隆了 `develop` 的服务器无需重新克隆。

### 自动部署

首次手动部署成功后，可让 cron 每五分钟用 `--auto` 检查一次 `main`。脚本只在目标提交通过 GitHub 上的 `main` 推送 CI 后才部署该提交。公开仓库无需令牌。提交未变化、CI 未通过或 GitHub 不可用时，站点继续运行原版本。

以下示例适用于已启用 cron、由 root 管理 PM2、仓库位于 `/workspace` 的服务器。自动部署会以该账号执行仓库中的构建代码，请限制 `main` 的写入和合并权限。

如果仓库内脚本的 `--help` 尚未包含 `--auto`，先在 Bash 中输入已审核且包含自动部署功能的完整提交号，单独更新脚本。如果检测到本地改动，先用 `git status` 检查再继续。

```bash
cd /workspace/Tom-and-jerry-chase-wiki &&
  read -rp '已审核的提交号（40 位） ' sha &&
  [[ "$sha" =~ ^[0-9a-f]{40}$ ]] &&
  git -c core.filemode=false diff --quiet HEAD &&
  git fetch origin main &&
  git merge-base --is-ancestor "$sha" FETCH_HEAD &&
  git restore --source="$sha" --worktree -- scripts/ops/deploy_server.sh
```

运行一次检查并写入专用定时任务文件。检查时如有符合条件的新版本，会立即部署。

```bash
bash /workspace/Tom-and-jerry-chase-wiki/scripts/ops/deploy_server.sh --auto &&
  echo '*/5 * * * * root /bin/bash /workspace/Tom-and-jerry-chase-wiki/scripts/ops/deploy_server.sh --auto 2>&1 | /usr/bin/logger -t tjwiki-deploy' > /etc/cron.d/tjwiki-deploy
```

用 `journalctl -t tjwiki-deploy -n 50` 查看日志。维护、归档或回退前先移除 `/etc/cron.d/tjwiki-deploy` 并等待正在进行的部署结束。恢复时重新写入上面的任务。

- 如果线上提交不是候选提交的祖先，或两者的 `supabase/migrations/` 有差异，自动部署会暂停。核对历史，按[迁移手册](./supabase-migrations.md)处理需要的数据库变更，确认当前 `main` 已通过 CI 后手动部署一次。
- 开始准备候选版本后，同一提交只自动尝试一次。构建或切换失败时，排查日志后手动运行 `bash /workspace/Tom-and-jerry-chase-wiki/scripts/ops/deploy_server.sh` 重试，或推送修复。手动命令不检查 CI 和迁移。自动部署不能与 `--force-build` 同时使用。
- 如果当前版本的 `/api/version` 明确返回 `"gameDataArtifact": null`，自动部署会拒绝切换。确认目标提交已通过 CI 并处理完迁移后，手动加 `--force-build` 重建一次。新版本仍须提供有效的快照信息。

### 数据库变化后的同版本重建

部署脚本的跳过构建判断不包含数据库内容。游戏数据归档后，即使代码提交不变，也需要重新构建以更新数据快照。只重载 PM2 或看到提交号一致，不代表这一步完成。

在 VPS 仓库根目录运行：

```bash
./scripts/ops/deploy_server.sh --force-build
```

`--force-build` 强制创建独立候选版本，保留上一版本和失败恢复，不强制安装依赖；不需要手动删除构建复用记录或整个 `.next`。确认最终日志为 `build=built`，然后按[游戏数据归档流程](./game-data-action-compaction.md)运行最终检查。使用仓库外的脚本副本时，先更新该副本以支持此流程。

### 依赖安装

依赖成功安装后，脚本会在 `node_modules` 中保存依赖输入指纹。`package.json`、`package-lock.json`、`.npmrc`、Node/npm 版本、平台架构及安装策略都未变化时，新候选目录会复制匹配依赖并跳过 `npm ci`。构建缓存也独立复制，候选版本不会写入当前版本的缓存。

如果 `node_modules` 可能被手动修改或损坏，可强制重新安装：

```bash
FORCE_DEPENDENCY_INSTALL=1 ./scripts/ops/deploy_server.sh
```

### 公开路径健康检查

部署脚本默认检查本机 `/api/health` 的响应，以及 `/api/version` 是否包含预期提交版本和 `gameDataArtifact` 对象。关闭文章功能时生成的空快照对象也可通过检查。手动 `--force-build` 恢复时，现有版本及其回退允许该字段显式为 `null`，不允许缺失。候选版本始终要求快照对象。

如需在切换、回退或复用构建时一并验证反向代理或 CDN 的公开路径，可传入以下变量。准备候选版本前对当前版本的初检只使用本机检查地址。

```bash
PUBLIC_HEALTH_CHECK_URL=https://www.example.com/api/health \
PUBLIC_VERSION_CHECK_URL=https://www.example.com/api/version \
./scripts/ops/deploy_server.sh
```

可通过 `HEALTH_CHECK_MAX_ATTEMPTS` 和 `HEALTH_CHECK_RETRY_DELAY_SECONDS` 调整验证次数和间隔。公开 URL 必须指向本次部署的站点，避免验证到其他环境或旧域名。

## 反向代理和缓存

[`next.config.ts`](../../next.config.ts) 配置了 CSP 和 HSTS 等响应头。使用 Netlify、Cloudflare、Nginx 或其他代理时，还应为静态资源配置与 `vercel.json` 一致的缓存策略。

变更代理或 CDN 配置后，至少检查：

- 首页、静态资源和 `/_next/` 资源可访问；
- `/api/health` 和 `/api/version` 未被错误缓存；
- HTTPS、Host、`X-Forwarded-For` 和 `X-Forwarded-Proto` 转发符合部署拓扑；
- 旧构建资源不会覆盖当前部署。

## AI 助手对话校验

AI 助手复用现有服务端 `SUPABASE_SECRET_KEY`，未配置时兼容 `SUPABASE_SERVICE_ROLE_KEY`，不需要额外的聊天签名环境变量。服务端从该凭据派生仅用于对话历史签名的密钥；凭据和派生密钥都不会发送给浏览器。缺少这两种凭据时，聊天 API 返回 `503`。

同一环境的所有实例必须使用相同凭据。不要放入 `NEXT_PUBLIC_*` 变量或提交到仓库。更换凭据会使现有对话签名失效，用户需清空对话重新开始。

对话文本和签名保存在各账号独立的浏览器 localStorage 中，不写入聊天数据库。服务端只接受经过校验的历史加一个新问题，并在完整回答结束时签发有效期 30 天的新签名；签名绑定账号、会话和上下文消息内容、角色、ID 及顺序。上下文裁剪在校验之后进行，新的签名覆盖裁剪后的窗口。旧版无签名对话和中断的部分回答仍可查看，但不会作为历史发送给模型；重试使用此前有效的上下文和原问题。校验失败返回不可缓存的 `409`，不调用模型。

此机制防止伪造历史，不保证回答内容正确，也不阻止有效签名在过期前被重放或用于分支；强制单一最新会话需要额外的服务端状态。

## Supabase 认证延迟

生产项目 `tjwiki` 已于 2026-10-01 从旧版 HS256 签名迁移到 ES256；旧密钥保留为 `previously_used`，继续接受尚未过期的会话。新登录和令牌刷新会使用 ES256，`getClaims()` 可利用缓存的公钥在本地验签。首次获取公钥和刷新会话仍需要访问 Supabase。

此迁移不需要替换 API key。撤销旧签名密钥是单独的维护操作：须先确认旧令牌已过期及旧版 API key 等依赖已处理，具体步骤见 [Supabase 签名密钥文档](https://supabase.com/docs/guides/auth/signing-keys)。

公开百科页面的 GET/HEAD 请求跳过代理中的会话刷新。其余页面的代理认证最多等待 5 秒；超时或认证服务临时故障返回不可缓存的 `503`，并带有 `Retry-After: 5`，保留浏览器会话供用户重试。超时会取消进行中的请求并阻止后续重试访问网络或写入 Cookie。此限制仅作用于代理认证，不改变数据库查询、构建及 API 路由的重试策略。

## Cloudflare Tunnel

首次部署推荐使用 [`DEPLOY.md`](../../DEPLOY.md) 中的 Dashboard 管理方式。Cloudflare 也建议大多数场景使用 remotely-managed Tunnel；本地管理方式主要用于测试、旧配置或必须把路由配置保存在服务器上的场景。

### 本地管理方式

1. 安装 `cloudflared`，然后登录并创建 Tunnel：

   ```bash
   cloudflared tunnel login
   cloudflared tunnel create tjwiki
   cloudflared tunnel list
   ```

2. 从创建命令的输出中记录 Tunnel UUID 和凭据文件的真实路径。凭据文件名是 UUID，不是 Tunnel 名称。
3. 在当前用户的 `~/.cloudflared/config.yml` 中配置路由：

   ```yml
   tunnel: <TUNNEL_UUID>
   credentials-file: /home/<USER>/.cloudflared/<TUNNEL_UUID>.json

   ingress:
     - hostname: wiki.example.com
       service: http://127.0.0.1:3000
     - service: http_status:404
   ```

4. 验证配置并绑定 DNS：

   ```bash
   cloudflared tunnel ingress validate
   cloudflared tunnel route dns tjwiki wiki.example.com
   ```

5. 显式指定配置文件安装系统服务，避免 `sudo` 将 `$HOME` 切换到 `/root` 后找不到配置：

   ```bash
   sudo cloudflared --config "$HOME/.cloudflared/config.yml" service install
   sudo systemctl start cloudflared
   sudo systemctl status cloudflared --no-pager
   ```

不要把 remotely-managed Tunnel 的 token 服务命令与本地 `config.yml`/credentials-file 流程混用。详细说明以 Cloudflare 的[本地管理 Tunnel](https://developers.cloudflare.com/tunnel/features/locally-managed-tunnels/)和[Linux 服务](https://developers.cloudflare.com/tunnel/features/locally-managed-tunnels/as-a-service/linux/)文档为准。
