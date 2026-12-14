# 安全策略

## 报告安全问题

请先查看[仓库安全页](https://github.com/asHOH/Tom-and-jerry-chase-wiki/security)。若有 **Report a vulnerability** 入口，请私下提交受影响的页面或版本、影响范围和脱敏后的复现步骤。

若没有该入口，可在 [GitHub Issues](https://github.com/asHOH/Tom-and-jerry-chase-wiki/issues/new) 请求维护者提供私下联系方式。请勿公开漏洞细节、复现步骤或未脱敏的日志。任何报告都不要附上真实密码、密钥、会话凭据或他人个人信息。

## 数据与部署

账户、评论、反馈和安全防护等功能可能处理联系方式、IP 地址、用户代理和用户提交的内容。具体范围取决于启用的功能和部署环境，详见[隐私说明](README.md#隐私)。

本站生产环境使用 VPS 和 Cloudflare Tunnel，Vercel 用于开发预览。[自托管](DEPLOY.md)时请使用自己的服务凭据，勿将含密钥的环境文件提交到仓库。

## 仓库中的安全措施

- [Supabase 管理客户端](src/lib/supabase/admin.ts)仅供服务端使用。按[环境变量示例](.env.example)区分公开配置与服务端密钥。
- [Next.js 配置](next.config.ts)设置响应头，包括 [内容安全策略](csp.config.ts)、`X-Content-Type-Options`、`X-Frame-Options` 和 `Referrer-Policy`。
- [Dependabot](.github/dependabot.yml) 按周检查依赖版本并提出更新。[依赖审计工作流](.github/workflows/dependency-check.yml)按周及在指定分支的依赖清单或锁文件变更时运行，发现中等及以上严重程度的漏洞时检查失败。
