# 猫和老鼠手游百科

[猫鼠百科](https://www.tjwiki.com)是《猫和老鼠手游》的非官方玩家资料站。你可以搜索角色、技能、知识卡、道具和状态，切换简略与详细描述，查阅游戏机制，也可以分享攻略和修订资料。

[![CI](https://github.com/asHOH/Tom-and-jerry-chase-wiki/actions/workflows/ci.yml/badge.svg)](https://github.com/asHOH/Tom-and-jerry-chase-wiki/actions/workflows/ci.yml)
[![猫鼠百科](https://img.shields.io/badge/网站-猫鼠百科-blue)](https://www.tjwiki.com)
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)
[![License: CC BY 4.0](https://img.shields.io/badge/License-CC%20BY%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by/4.0/)
[![QQ群](https://img.shields.io/badge/QQ群-615882730-brightgreen?logo=tencentqq&logoColor=white)](https://qun.qq.com/universal-share/share?ac=1&authKey=%2BgPPblp3JfnQP2o3BI5PO1NmwvsNciCCaVCtSI9T6RAbv6yV2QHzzjz6gwY%2Bva9U&busi_data=eyJncm91cENvZGUiOiI2MTU4ODI3MzAiLCJ0b2tlbiI6Ijg3Ym9kMk9HTUVFTnJSU25GU2JCdWJoNEwxNGNOUlhWMGgvK3lMTWRGdy80Z0FnaUd4Yy9LYkZsYUJ5ZStTbUgiLCJ1aW4iOiIyOTAxODMzMjI1In0%3D&data=0yzCZAnaW0ZOxf01YibLkPBLkN17DRX2fS1NGi5Nndx2Qq2DMFDdWr1pxH3J8F9RefUGjWh_Zel5Rfjy-dPZ2A&svctype=4&tempid=h5_group_info)

[网站使用指南](https://www.tjwiki.com/usages/) · [猫鼠地图百科](https://maps.tjwiki.com/) · [开发预览](https://dev.tjwiki.com) · [文档索引](docs/README.md) · [贡献者](CONTRIBUTORS.md)

## 📁 项目结构

项目使用 [Next.js 16](https://nextjs.org/) App Router、[React 19](https://react.dev/)、[TypeScript](https://www.typescriptlang.org/) 和 [Tailwind CSS 4](https://tailwindcss.com/)。[Supabase](https://supabase.com/) 提供认证和数据库服务。

- [src/app](src/app/) 组织页面和 API 路由。[src/features](src/features/) 按角色、知识卡、文章等功能划分模块。
- [src/components](src/components/) 提供共享组件，[src/hooks](src/hooks/) 提供通用钩子。
- [src/data](src/data/) 和各功能模块提供游戏数据基线。[src/lib](src/lib/) 负责合并线上公开改动、管理编辑会话等逻辑。
- [scripts](scripts/) 存放构建和运维脚本，[supabase/migrations](supabase/migrations/) 维护数据库迁移。

从[项目架构](docs/architecture.md)了解角色页面如何读取资料，以及一次编辑如何发布。

## 💻 本地开发

使用 [package.json](package.json) 中 `engines`、`devEngines` 和 `packageManager` 指定的版本，当前为 Node.js 26 和 npm 11.20.0。

```bash
git clone https://github.com/asHOH/Tom-and-jerry-chase-wiki.git
cd Tom-and-jerry-chase-wiki
npm ci
```

将 [`.env.example`](.env.example) 复制为 `.env.local`，按注释配置所需功能。运行 `npm run dev`，打开 [localhost:3000](http://localhost:3000)。

仅在需要变更依赖并更新 `package-lock.json` 时使用 `npm install`。

### 常用命令

```bash
npm run build                 # 构建生产版本
npm run start                 # 启动生产服务器

# 验证
npm run lint                  # 运行 Oxlint
npm run check:markdown-links  # 检查本地链接和标题锚点，跳过 docs/archive/
npm run prettier:check        # 检查格式
npm run type-check            # TypeScript 类型检查
npm test                      # 应用测试
npm run test:scripts          # 脚本测试
```

其他命令见 [package.json](package.json) 的 `scripts`，提交前可对照 [CI 检查](.github/workflows/README.md)。

## 🚢 部署

本站生产环境使用 VPS 和 Cloudflare Tunnel，开发预览使用 Vercel。自行搭建站点请看[首次部署指南](DEPLOY.md)，已有站点请看[服务器维护手册](docs/operations/server-deployment.md)。

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FasHOH%2FTom-and-jerry-chase-wiki%2Ftree%2Fdevelop&env=NEXT_PUBLIC_DISABLE_ARTICLES,NEXT_PUBLIC_DISABLE_FEEDBACK_EMAIL,NEXT_TELEMETRY_DISABLED&envDefaults=%7B%22NEXT_PUBLIC_DISABLE_ARTICLES%22%3A%221%22%2C%22NEXT_PUBLIC_DISABLE_FEEDBACK_EMAIL%22%3A%221%22%2C%22NEXT_TELEMETRY_DISABLED%22%3A%221%22%7D&envDescription=The%20environmental%20values%20disable%20some%20features.&project-name=tjwiki&repository-name=tjwiki&demo-title=%E7%8C%AB%E5%92%8C%E8%80%81%E9%BC%A0%E6%89%8B%E6%B8%B8%E7%99%BE%E7%A7%91&demo-description=%E7%8C%AB%E5%92%8C%E8%80%81%E9%BC%A0%E6%89%8B%E6%B8%B8%E7%99%BE%E7%A7%91%20-%20%E6%8F%90%E4%BE%9B%E8%AF%A6%E7%BB%86%E7%9A%84%E8%A7%92%E8%89%B2%E5%B1%9E%E6%80%A7%E3%80%81%E6%8A%80%E8%83%BD%E3%80%81%E5%8A%A0%E7%82%B9%E3%80%81%E7%9F%A5%E8%AF%86%E5%8D%A1%E6%9F%A5%E8%AF%A2%E6%8E%A8%E8%8D%90%E7%AD%89%E6%95%B0%E6%8D%AE%E5%92%8C%E6%94%BB%E7%95%A5&demo-url=https%3A%2F%2Fwww.tjwiki.com&demo-image=https%3A%2F%2Fwww.tjwiki.com%2Ficon.png)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https%3A%2F%2Fgithub.com%2FasHOH%2FTom-and-jerry-chase-wiki#NEXT_PUBLIC_DISABLE_ARTICLES=1&NEXT_PUBLIC_DISABLE_FEEDBACK_EMAIL=1&NEXT_TELEMETRY_DISABLED=1&branch=develop)

## 🤝 参与项目

欢迎[编辑资料或投稿](https://www.tjwiki.com/usages/edit/)、提交 Pull Request，或加入 [QQ 交流群 615882730](https://qun.qq.com/universal-share/share?ac=1&authKey=%2BgPPblp3JfnQP2o3BI5PO1NmwvsNciCCaVCtSI9T6RAbv6yV2QHzzjz6gwY%2Bva9U&busi_data=eyJncm91cENvZGUiOiI2MTU4ODI3MzAiLCJ0b2tlbiI6Ijg3Ym9kMk9HTUVFTnJSU25GU2JCdWJoNEwxNGNOUlhWMGgvK3lMTWRGdy80Z0FnaUd4Yy9LYkZsYUJ5ZStTbUgiLCJ1aW4iOiIyOTAxODMzMjI1In0%3D&data=0yzCZAnaW0ZOxf01YibLkPBLkN17DRX2fS1NGi5Nndx2Qq2DMFDdWr1pxH3J8F9RefUGjWh_Zel5Rfjy-dPZ2A&svctype=4&tempid=h5_group_info) 讨论。欢迎协助统一技能描述中的“硬直”“眩晕”等术语，或为二创画廊提供素材。

感谢[所有贡献者](CONTRIBUTORS.md)提供测试数据、图片、代码和文案。欢迎通过 Patreon [赞助](https://patreon.com/asHOH)。特别感谢所有[赞助者](SPONSORS.md)！

## 📄 版权与许可

- **代码**: [GPL-3.0](./LICENSE-GPL) 许可。
- **本项目有权授权的原创数据与文档内容**: [CC BY 4.0](./LICENSE-CC-BY) 许可；使用时请按许可证要求署名相关作者、链接许可证与本仓库，并注明是否作出修改。
- **第三方开源素材**: 保留其各自的许可证；已收录素材的来源、适用范围和许可证副本见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。

《猫和老鼠手游》的角色、名称、标识、画面、地图、图标及其他游戏素材不在上述开源许可范围内，相关权利归相应权利人所有。

## ⚠️ 免责声明

本网站是独立维护的非官方玩家资料项目，仅供学习与交流。

### 隐私

为提供账户、评论、反馈、通知、安全防护与站点分析等功能，本网站可能处理用户名、昵称、联系方式、IP 地址、用户代理、访问记录及用户主动提交的公开内容；启用的第三方服务也可能处理相关数据。具体处理情况取决于所启用的功能和部署环境。请勿提交不必要的敏感个人信息；如需查询、更正或删除相关信息，请通过本站提供的反馈或联系渠道联系维护者。

### 知识产权与非关联声明

本网站不代表 Warner Bros. Entertainment Inc.、Turner Entertainment Co.、网易或其他相关权利人，也不表示其认可、赞助或与本网站存在合作关系。Tom and Jerry、相关角色、名称、标识及游戏素材的权利归相应权利人所有。

本站部分页面可能展示第三方游戏画面、地图、图标及其他素材，用于相关内容的识别、说明和讨论。本网站不主张这些素材的所有权，不将其纳入本项目的开源许可，也不授予他人再使用许可。

如您认为页面或素材涉及侵权，请通过本站提供的反馈或联系渠道提交具体链接、权利说明及必要的证明材料；维护者会在核查后按实际情况处理。
