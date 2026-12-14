# 首次部署指南（零基础）

首次搭建站点时，任选一种部署方式即可。已有站点请直接看[更新检查和维护手册](#部署完成后的维护)。

| 你的环境                                | 部署方式                                            |
| --------------------------------------- | --------------------------------------------------- |
| 不想维护服务器                          | [Vercel 或 Netlify](#托管平台)                      |
| 已安装 Docker 或想用容器运行            | [Docker Compose](#方法一-docker)                    |
| 有 Linux 服务器，需要自动构建和失败恢复 | [自动化运维脚本](#方法二-自动化运维脚本-linux-推荐) |
| 想自行管理 Node.js 和构建过程           | [手动构建](#方法三-手动构建)                        |

自托管默认使用 `3000` 端口。确认本机能访问后，如需绑定域名，可选 [Cloudflare Tunnel](#方式一-cloudflare-tunnel)（无需公网 IP）或 [Nginx / Caddy](#方式二-配置-nginx-或-caddy)（需要公网 IP）。

## 托管平台

登录所选平台，点击对应按钮，确认部署分支和环境变量后再部署。按钮预设关闭文章和反馈邮件功能。

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FasHOH%2FTom-and-jerry-chase-wiki%2Ftree%2Fdevelop&env=NEXT_PUBLIC_DISABLE_ARTICLES,NEXT_PUBLIC_DISABLE_FEEDBACK_EMAIL,NEXT_TELEMETRY_DISABLED&envDefaults=%7B%22NEXT_PUBLIC_DISABLE_ARTICLES%22%3A%221%22%2C%22NEXT_PUBLIC_DISABLE_FEEDBACK_EMAIL%22%3A%221%22%2C%22NEXT_TELEMETRY_DISABLED%22%3A%221%22%7D&envDescription=The%20environmental%20values%20disable%20some%20features.&project-name=tjwiki&repository-name=tjwiki&demo-title=%E7%8C%AB%E5%92%8C%E8%80%81%E9%BC%A0%E6%89%8B%E6%B8%B8%E7%99%BE%E7%A7%91&demo-description=%E7%8C%AB%E5%92%8C%E8%80%81%E9%BC%A0%E6%89%8B%E6%B8%B8%E7%99%BE%E7%A7%91%20-%20%E6%8F%90%E4%BE%9B%E8%AF%A6%E7%BB%86%E7%9A%84%E8%A7%92%E8%89%B2%E5%B1%9E%E6%80%A7%E3%80%81%E6%8A%80%E8%83%BD%E3%80%81%E5%8A%A0%E7%82%B9%E3%80%81%E7%9F%A5%E8%AF%86%E5%8D%A1%E6%9F%A5%E8%AF%A2%E6%8E%A8%E8%8D%90%E7%AD%89%E6%95%B0%E6%8D%AE%E5%92%8C%E6%94%BB%E7%95%A5&demo-url=https%3A%2F%2Fwww.tjwiki.com&demo-image=https%3A%2F%2Fwww.tjwiki.com%2Ficon.png)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https%3A%2F%2Fgithub.com%2FasHOH%2FTom-and-jerry-chase-wiki#NEXT_PUBLIC_DISABLE_ARTICLES=1&NEXT_PUBLIC_DISABLE_FEEDBACK_EMAIL=1&NEXT_TELEMETRY_DISABLED=1&branch=develop)

## 方法一 Docker

### 第 1 步 安装 Docker

#### Ubuntu / Debian

```bash
sudo apt update
sudo apt install -y ca-certificates curl gnupg
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
```

#### macOS / Windows

安装 [Docker Desktop](https://www.docker.com/products/docker-desktop) 并打开

### 第 2 步 获取项目代码

```bash
git clone https://github.com/asHOH/Tom-and-jerry-chase-wiki.git
cd Tom-and-jerry-chase-wiki
git checkout develop
```

### 第 3 步 构建并启动

```bash
docker compose build
docker compose up -d
```

第一次会比较慢，因为需要下载依赖并构建。

### 更新

```bash
git pull
docker compose build
docker compose up -d
```

## 方法二 自动化运维脚本 (Linux 推荐)

`scripts/ops/deploy_server.sh` 是推荐的 Linux 生产部署脚本，一次性执行拉取代码、安装依赖、构建，并在成功后重载 pm2。`scripts/ops/start_server.sh` 只负责运行时启动 `next start`，供 pm2 托管。特点：

- **独立构建与恢复**: 在独立发布目录安装依赖和构建，期间当前站点继续运行；构建成功后短暂重启 pm2 切换版本，启动或验证失败时自动尝试恢复上一版本
- **环境配置**: 自动安装 NVM 与 Node.js；自动切换 npm 镜像源（npmmirror/官方）
- **智能更新**: Git 拉取防超时；依赖未变化时跳过重复安装
- **运行托管**: pm2 只托管站点进程；`cloudflared` 单独作为系统服务运行

### 使用方法

1. 下载脚本：

   ```bash
   mkdir -p ~/tjwiki-ops
   cd ~/tjwiki-ops
   wget https://raw.githubusercontent.com/asHOH/Tom-and-jerry-chase-wiki/main/scripts/ops/deploy_server.sh
   wget https://raw.githubusercontent.com/asHOH/Tom-and-jerry-chase-wiki/main/scripts/ops/start_server.sh
   chmod +x deploy_server.sh start_server.sh
   ```

2. 首次部署：

   ```bash
   ./deploy_server.sh
   ```

   首次运行会克隆仓库到 `Tom-and-jerry-chase-wiki` 目录，并在缺少 `.env.production` 时提示先补齐生产环境变量。

3. 后续手动更新默认部署 `main`。希望在 `main` 通过 CI 后自动更新，可按[服务器部署与维护手册](./docs/operations/server-deployment.md#自动部署)配置 cron。手动更新命令如下。

   ```bash
   cd ~/tjwiki-ops
   ./deploy_server.sh
   ```

4. 部署成功后，脚本会检查本机健康状态和提交版本；构建失败时会尝试恢复上一可用版本。高级参数和恢复机制见[服务器部署与维护手册](./docs/operations/server-deployment.md)。

5. 配置 pm2 开机自启：

   ```bash
   pm2 startup
   pm2 save
   ```

   `pm2 startup` 会输出一条需要使用 `sudo` 执行的命令，请按提示执行一次。

### 登录与注册的备用验证码（可选）

主验证使用 Turnstile 时，保留 `NEXT_PUBLIC_CAPTCHA_PROVIDER=turnstile`、`NEXT_PUBLIC_CAPTCHA_SITE_KEY` 和 `CAPTCHA_SECRET_KEY`。如需让用户在验证失败或等待过久时切换到 hCaptcha，在 `.env.production` 中同时配置以下两项并重新构建部署。

- `NEXT_PUBLIC_HCAPTCHA_FALLBACK_SITE_KEY` 填写用于本站域名的 hCaptcha 站点密钥。
- `HCAPTCHA_FALLBACK_SECRET_KEY` 填写对应的 hCaptcha 服务端密钥，仅供服务端使用。

不启用备用验证时，两项均留空。仅配置备用站点密钥会显示切换按钮，但服务端会拒绝该验证。原有单独使用 hCaptcha 的部署仍使用主验证的三项配置。

## 方法三 手动构建

### 第 1 步 安装 Node.js

```bash
curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.nvm/nvm.sh
# 版本要求以 package.json 的 engines、packageManager 和 devEngines 为准
nvm install 26
nvm use 26
npm install --global npm@11.20.0
```

### 第 2 步 下载项目

```bash
git clone https://github.com/asHOH/Tom-and-jerry-chase-wiki.git
cd Tom-and-jerry-chase-wiki
```

### 第 3 步 设置环境变量

[`.env.example`](./.env.example) 是部署环境变量示例，请复制为 `.env.local`，再按照文件内的注释替换需要启用的功能所对应的值：

```bash
cp .env.example .env.local
```

### 第 4 步 安装依赖与构建

```bash
npm install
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

#### 第 2 步 在 Dashboard 创建 Tunnel

1. 在 Cloudflare Dashboard 打开 **Networking > Tunnels**。
2. 创建一个 Cloudflared Tunnel。
3. 添加 Public Hostname，例如 `wiki.example.com`，Service 设置为 `http://127.0.0.1:3000`。

#### 第 3 步 安装 cloudflared

Ubuntu / Debian：

```bash
sudo mkdir -p --mode=0755 /usr/share/keyrings
curl -fsSL https://pkg.cloudflare.com/cloudflare-main.gpg | sudo tee /usr/share/keyrings/cloudflare-main.gpg >/dev/null
echo 'deb [signed-by=/usr/share/keyrings/cloudflare-main.gpg] https://pkg.cloudflare.com/cloudflared any main' | sudo tee /etc/apt/sources.list.d/cloudflared.list
sudo apt update
sudo apt install -y cloudflared
```

#### 第 4 步 运行服务

打开刚创建的 Tunnel，选择添加 connector/replica，然后复制 Dashboard 显示的 Linux 安装命令，形式如下。其中 token 属于敏感凭据，不要提交到 Git 或分享给他人：

```bash
sudo cloudflared service install <TUNNEL_TOKEN>
```

检查服务状态：

```bash
sudo systemctl status cloudflared --no-pager
journalctl -u cloudflared -n 50 --no-pager
```

如果服务是 `active (running)` 且 Dashboard 显示 connector 已连接，Tunnel 就已连通。Cloudflare 的当前安装说明见[官方文档](https://developers.cloudflare.com/tunnel/downloads/)。

#### 第 5 步 访问

- `https://wiki.example.com/`

### 方式二 配置 Nginx 或 Caddy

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

现在访问 `http://YOUR_DOMAIN/` 就会转到 3000。

#### 选项 B Caddy

安装

```bash
sudo apt update
sudo apt install -y caddy
```

编辑配置

```bash
sudo vim /etc/caddy/Caddyfile
```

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
- 编辑、查询参数、RSC/预取、登录、上述 cookie及用户草稿请求绕过缓存；检查规则冲突，验证普通请求 HIT、绕过请求不 HIT 及发布后刷新，再扩大范围；异常时关闭允许缓存的规则。

## 部署完成后的维护

### 已有站点的游戏数据覆盖检查

更新已有站点时，`deploy_server.sh` 会将当前运行版本的源码目录作为 `GAME_DATA_BASELINE_DIR` 传给构建。构建使用同一份已批准编辑快照，检查基线数据变化与编辑写入路径是否重叠；数组按整体比较，发现重叠即停止构建并列出相关记录和路径。先将需要保留的已批准修改合入候选基线，再按[游戏数据归档流程](./docs/operations/game-data-action-compaction.md)处理相关记录；不要直接删除记录，也不要撤销数组上下文校验。

手动或预览构建可设置 `GAME_DATA_BASELINE_DIR=/absolute/path/to/active-release`，该目录必须保留已部署源码和依赖。未提供基线且存在已批准编辑时，构建会警告检查不可用；首次部署没有可比较的旧版本。提供了无法读取的基线则构建失败。未配置 Supabase 或禁用文章时仍可正常离线构建。

此检查用于阻止历史已批准编辑覆盖新的基线数据，不改变历史回放语义。它沿用构建期间的编辑版本检查；构建结束至切换版本之间仍应避免批准编辑，运行时新增编辑不受该部署检查保护。

### 维护手册

首次部署后，遇到对应维护任务时可参考以下文档：

- [服务器部署与维护手册](./docs/operations/server-deployment.md)：部署脚本恢复机制、高级健康检查、反向代理和 Cloudflare Tunnel 高级配置。
- [Supabase 数据库迁移运维手册](./docs/operations/supabase-migrations.md)：已有站点出现新 migration 时的检查、推送和历史核对。
- [游戏数据修改归档与切换运维手册](./docs/operations/game-data-action-compaction.md)：Supabase 中积累了已审核的游戏数据修改，并准备永久合并进仓库时使用。
