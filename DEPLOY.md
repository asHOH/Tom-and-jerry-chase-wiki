# 首次部署指南（零基础）

首次搭建站点时，任选一种部署方式即可。已有站点请直接看[更新检查和维护手册](#部署完成后的维护)。

| 你的环境                                | 部署方式                                            |
| --------------------------------------- | --------------------------------------------------- |
| 不想维护服务器                          | [Vercel 或 Netlify](#托管平台)                      |
| 已安装 Docker 或想用容器运行            | [Docker Compose](#方法一-docker)                    |
| 有 Linux 服务器，需要自动构建和失败恢复 | [自动化运维脚本](#方法二-自动化运维脚本-linux-推荐) |
| 想自行管理 Node.js 和构建过程           | [手动构建](#方法三-手动构建)                        |

自托管默认使用 `3000` 端口。确认本机能访问后，如需绑定域名，可选 [Cloudflare Tunnel](#方式一-cloudflare-tunnel)（无需公网 IP）或 [Nginx / Caddy](#方式二-配置-nginx-或-caddy)（需要公网 IP）。

从 [`.env.example`](.env.example) 创建配置后，请把 `NEXT_PUBLIC_SITE_URL` 改为自己的站点地址。启用的服务使用自己的凭据，未使用的凭据请注释掉，尤其不要保留 `FLOWKEY` 和 `NOTIFICATION_UNSUBSCRIBE_SECRET` 的示例值。

## 托管平台

登录所选平台，点击对应按钮，确认部署分支和环境变量后再部署。按钮预设关闭文章和反馈邮件功能。

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FasHOH%2FTom-and-jerry-chase-wiki%2Ftree%2Fdevelop&env=NEXT_PUBLIC_DISABLE_ARTICLES,NEXT_PUBLIC_DISABLE_FEEDBACK_EMAIL,NEXT_TELEMETRY_DISABLED&envDefaults=%7B%22NEXT_PUBLIC_DISABLE_ARTICLES%22%3A%221%22%2C%22NEXT_PUBLIC_DISABLE_FEEDBACK_EMAIL%22%3A%221%22%2C%22NEXT_TELEMETRY_DISABLED%22%3A%221%22%7D&envDescription=The%20environmental%20values%20disable%20some%20features.&project-name=tjwiki&repository-name=tjwiki&demo-title=%E7%8C%AB%E5%92%8C%E8%80%81%E9%BC%A0%E6%89%8B%E6%B8%B8%E7%99%BE%E7%A7%91&demo-description=%E7%8C%AB%E5%92%8C%E8%80%81%E9%BC%A0%E6%89%8B%E6%B8%B8%E7%99%BE%E7%A7%91%20-%20%E6%8F%90%E4%BE%9B%E8%AF%A6%E7%BB%86%E7%9A%84%E8%A7%92%E8%89%B2%E5%B1%9E%E6%80%A7%E3%80%81%E6%8A%80%E8%83%BD%E3%80%81%E5%8A%A0%E7%82%B9%E3%80%81%E7%9F%A5%E8%AF%86%E5%8D%A1%E6%9F%A5%E8%AF%A2%E6%8E%A8%E8%8D%90%E7%AD%89%E6%95%B0%E6%8D%AE%E5%92%8C%E6%94%BB%E7%95%A5&demo-url=https%3A%2F%2Fwww.tjwiki.com&demo-image=https%3A%2F%2Fwww.tjwiki.com%2Ficon.png)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https%3A%2F%2Fgithub.com%2FasHOH%2FTom-and-jerry-chase-wiki#NEXT_PUBLIC_DISABLE_ARTICLES=1&NEXT_PUBLIC_DISABLE_FEEDBACK_EMAIL=1&NEXT_TELEMETRY_DISABLED=1&branch=develop)

## 方法一 Docker

### 第 1 步 安装 Docker

- Linux 按发行版安装 Docker Engine 和 Compose 插件。请分别使用 [Ubuntu 安装指南](https://docs.docker.com/engine/install/ubuntu/)或 [Debian 安装指南](https://docs.docker.com/engine/install/debian/)，不要混用软件源。
- macOS / Windows 安装并启动 [Docker Desktop](https://docs.docker.com/desktop/)。

确认 Docker 已运行，且 `docker compose version` 能显示版本。以下命令假设当前用户有权使用 Docker。

### 第 2 步 获取项目代码

```bash
git clone --branch main https://github.com/asHOH/Tom-and-jerry-chase-wiki.git
cd Tom-and-jerry-chase-wiki
```

### 第 3 步 构建并启动

[Dockerfile](Dockerfile) 和 [Compose 配置](docker-compose.yml)默认关闭文章和反馈邮件。构建前检查 Dockerfile 最后阶段的 CSP 文件名。若仓库只有 [`csp.config.ts`](csp.config.ts)，而复制指令仍引用 `csp.config.mjs`，构建会在复制时失败。请先在本地将该行改为以下内容，或改用[手动构建](#方法三-手动构建)。

```dockerfile
COPY --from=builder /app/csp.config.ts ./csp.config.ts
```

```bash
docker compose build && docker compose up -d
```

在宿主机打开 [http://localhost:3000](http://localhost:3000)。更新时先核对本地修改，拉取新版本后重新执行构建和启动命令。

## 方法二 自动化运维脚本 (Linux 推荐)

[部署脚本](scripts/ops/deploy_server.sh)默认拉取 `main`，在独立目录构建，再由 PM2 运行版本内的[启动脚本](scripts/ops/start_server.sh)。更新时，构建失败不会停止当前站点。切换后若启动或验证失败，脚本会尝试恢复上一版本。

### 使用方法

建议使用专用部署账号。若 `~/.nvm/nvm.sh` 缺失或为空，脚本会删除 `~/.nvm` 后重装。每次部署前先保存原仓库中已跟踪文件的本地修改，成功切换后脚本会将原仓库硬重置到部署提交。

1. 在安装了 Bash、Git、curl 和 `flock` 的 Linux 主机上，用部署账号下载并检查脚本。

   ```bash
   mkdir -p ~/tjwiki-ops
   cd ~/tjwiki-ops
   curl -fSLO https://raw.githubusercontent.com/asHOH/Tom-and-jerry-chase-wiki/main/scripts/ops/deploy_server.sh
   ```

2. 运行 `bash deploy_server.sh`。首次运行会克隆仓库。若缺少生产配置，脚本会从示例创建 `Tom-and-jerry-chase-wiki/.env.production` 并退出，此时尚未部署。

3. 编辑刚生成的 `.env.production`，按文首说明替换示例值。脚本会用 Bash 加载该文件，只使用可信配置。然后重新部署。

   ```bash
   cd ~/tjwiki-ops/Tom-and-jerry-chase-wiki
   bash scripts/ops/deploy_server.sh
   ```

   脚本会准备 NVM、Node.js、npm 和 PM2。看到 `Deployment complete` 后再验证站点。以后可在仓库根目录运行同一命令更新。手动部署不会检查 CI 或数据库迁移，更新前请先[核对迁移](docs/operations/supabase-migrations.md)。

4. 如需开机自启，在同一账号的仓库根目录加载部署使用的 Node.js 版本并[配置 PM2](https://pm2.keymetrics.io/docs/usage/startup/)。

   ```bash
   . "$HOME/.nvm/nvm.sh"
   nvm use
   pm2 startup
   ```

   若 PM2 输出需要 `sudo` 的命令，按提示执行后再运行 `pm2 save`。如需在 `main` 通过 CI 后自动更新，参见[自动部署](docs/operations/server-deployment.md#自动部署)。

### 登录与注册的备用验证码（可选）

主验证使用 Turnstile 时，保留 `NEXT_PUBLIC_CAPTCHA_PROVIDER=turnstile`、`NEXT_PUBLIC_CAPTCHA_SITE_KEY` 和 `CAPTCHA_SECRET_KEY`。如需让用户在验证失败或等待过久时切换到 hCaptcha，在 `.env.production` 中同时配置以下两项并重新构建部署。

- `NEXT_PUBLIC_HCAPTCHA_FALLBACK_SITE_KEY` 填写用于本站域名的 hCaptcha 站点密钥。
- `HCAPTCHA_FALLBACK_SECRET_KEY` 填写对应的 hCaptcha 服务端密钥，仅供服务端使用。

不启用备用验证时，两项均留空。仅配置备用站点密钥会显示切换按钮，但服务端会拒绝该验证。原有单独使用 hCaptcha 的部署仍使用主验证的三项配置。

## 方法三 手动构建

### 第 1 步 安装 Node.js

按 [Node.js 下载指南](https://nodejs.org/en/download/)安装 [package.json](package.json) 指定的版本，当前为 Node.js 26 和 npm 11.20.0。已安装 [nvm](https://github.com/nvm-sh/nvm) 的用户可运行以下命令。

```bash
nvm install 26
nvm use 26
npm install --global npm@11.20.0
```

### 第 2 步 下载项目

```bash
git clone --branch main https://github.com/asHOH/Tom-and-jerry-chase-wiki.git
cd Tom-and-jerry-chase-wiki
```

### 第 3 步 设置环境变量

复制配置文件，再按文首说明编辑 `.env.local`。

```bash
cp .env.example .env.local
```

### 第 4 步 安装依赖与构建

```bash
npm ci
# 内存较小请先运行: export NEXT_CPU_COUNT=1
npm run build
```

### 第 5 步 启动

```bash
npm run start
```

## 进阶配置 (非 Vercel 部署)

如需启用版本显示、Analytics、ICP备案信息或 API 限流等可选功能，请以 [`.env.example`](./.env.example) 中的注释为准。

## 可选 让别人用域名访问

你已经能用 3000 端口打开网站后再看这一节。

### 方式一 Cloudflare Tunnel

没有公网 IP 时可以使用 Cloudflare Tunnel。首次部署推荐使用 Cloudflare Dashboard 管理的 Tunnel；本地 `config.yml` 管理方式见[服务器部署与维护手册](./docs/operations/server-deployment.md)。

#### 第 1 步 准备 Cloudflare 账号和域名

1. 注册 Cloudflare。
2. 把你的域名接入 Cloudflare，按提示修改 DNS。

#### 第 2 步 创建 Tunnel 并连接服务器

按 [Cloudflare 的 Dashboard 指南](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/get-started/create-remote-tunnel/)进入 **Networking → Tunnels**，创建 Tunnel。选择服务器对应的系统和架构，在运行站点的主机上执行面板提供的 `cloudflared` 安装和连接命令。命令中的 token 是敏感凭据，不要提交到 Git 或分享给他人。

使用 systemd 时可检查服务和日志。

```bash
sudo systemctl status cloudflared --no-pager
journalctl -u cloudflared -n 50 --no-pager
```

#### 第 3 步 添加域名

确认面板显示已连接后，打开该 Tunnel 的 **Routes → Add route → Published application**。选择域名并填写子域名，例如 `wiki.example.com`。服务类型选择 HTTP，地址填 `127.0.0.1:3000`。保存后访问 `https://wiki.example.com/`。

### 方式二 配置 Nginx 或 Caddy

先将域名解析到服务器，把示例中的 `YOUR_DOMAIN` 替换为实际域名。以下示例假设代理与站点在同一主机上。

#### 选项 A Nginx

安装

```bash
sudo apt update
sudo apt install -y nginx
```

创建配置文件

```bash
sudo vim /etc/nginx/sites-available/tjwiki
```

写入

```nginx
server {
  listen 80;
  server_name YOUR_DOMAIN;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

启用并重启

```bash
sudo ln -sf /etc/nginx/sites-available/tjwiki /etc/nginx/sites-enabled/tjwiki
sudo nginx -t
sudo systemctl restart nginx
```

这个示例只监听 HTTP 端口 80。对外提供登录、编辑等功能前，请先[配置 HTTPS](https://nginx.org/en/docs/http/configuring_https_servers.html) 并验证证书。

#### 选项 B Caddy

按 [Caddy 安装指南](https://caddyserver.com/docs/install)配置对应发行版的软件源并安装。使用系统服务时，编辑 `/etc/caddy/Caddyfile`，保留已有站点的配置。

写入

```caddy
YOUR_DOMAIN {
  reverse_proxy 127.0.0.1:3000
}
```

重启

```bash
sudo systemctl restart caddy
```

## 可选：Cloudflare 公开 HTML 缓存试运行

- 先部署发布成功后写入的 `tjwiki_recent_publish` cookie（300 秒），再启用缓存；它只绕过 Cloudflare，不保证离线或浏览器缓存的新鲜度。
- 仅试运行公开角色 HTML；用 [Cache Response Rules](https://developers.cloudflare.com/cache/how-to/cache-response-rules/) 设置 `s-maxage=60`、`stale-while-revalidate=0`、`stale-if-error=0`（Cloudflare only），保留源站私有响应限制和浏览器 TTL。
- 编辑、查询参数、RSC/预取、登录、上述 cookie 及用户草稿请求绕过缓存；检查规则冲突，验证普通请求 HIT、绕过请求不 HIT 及发布后刷新，再扩大范围；异常时关闭允许缓存的规则。

## 部署完成后的维护

### 已有站点的游戏数据覆盖检查

更新已有站点时，`deploy_server.sh` 会将当前运行版本的源码目录作为 `GAME_DATA_BASELINE_DIR` 传给构建。构建使用同一份[公开改动快照](docs/architecture.md#公开页面读到什么)，检查基线数据变化与编辑写入路径是否重叠；数组按整体比较，发现重叠即停止构建并列出相关记录和路径。先核对重叠的公开改动。自动公开但仍待复核的记录须先完成审核，只有符合条件的已批准公开记录才能按[游戏数据归档流程](./docs/operations/game-data-action-compaction.md)合入基线。不要直接删除记录或绕过数组上下文校验。

手动或预览构建可设置 `GAME_DATA_BASELINE_DIR=/absolute/path/to/active-release`，该目录必须保留已部署源码和依赖。未提供基线且存在公开改动时，构建会警告检查不可用；首次部署没有可比较的旧版本。提供了无法读取的基线则构建失败。未配置 Supabase 或禁用文章时仍可正常离线构建。

此检查用于阻止历史公开改动覆盖新的基线数据，不改变历史回放语义。它沿用构建期间的编辑版本检查；构建结束至切换版本之间仍应避免公开或撤销改动，运行时新增编辑不受该部署检查保护。

### 维护手册

首次部署后，遇到对应维护任务时可参考以下文档：

- [服务器部署与维护手册](./docs/operations/server-deployment.md)：部署脚本恢复机制、高级健康检查、反向代理和 Cloudflare Tunnel 高级配置。
- [Supabase 数据库迁移运维手册](./docs/operations/supabase-migrations.md)：已有站点出现新 migration 时的检查、推送和历史核对。
- [游戏数据修改归档与切换运维手册](./docs/operations/game-data-action-compaction.md)：Supabase 中积累了已审核的游戏数据修改，并准备永久合并进仓库时使用。
