# CxFi Scripts

这个目录包含 CxFi MVP 项目的各种实用脚本，按功能分类。

## 📂 目录结构

```
scripts/
├── solana/          # Solana 区块链和 NFT 操作
├── db/              # 数据库管理和迁移
├── admin/           # 管理工具（开发中）
├── ci/              # CI/CD 自动化脚本
└── README.md        # 本文件
```

---

## 🎯 快速导航

### 🔗 Solana / NFT 操作
**目录**: `scripts/solana/`

完整的 Solana NFT 测试脚本，包括：
- 生成 Treasury 钱包
- 铸造碳权 NFT
- 查询 NFT 和余额
- 销毁 NFT（碳抵换）

**查看详情**: [solana/README.md](./solana/README.md)

**快速开始**:
```bash
# 1. 生成钱包
tsx scripts/solana/01-generate-treasury.ts

# 2. 获取测试 SOL (手动访问 faucet)
# https://faucet.solana.com/

# 3. 铸造 NFT
tsx scripts/solana/02-mint-nft.ts --tonnes 5.0

# 4. 查询 NFT
tsx scripts/solana/03-query-nft.ts

# 5. 销毁 NFT
tsx scripts/solana/04-burn-nft.ts
```

---

### 🚀 CI/CD 自动化
**目录**: `scripts/ci/`

GitHub Actions 使用的 CI/CD 脚本，包括：
- 拉取 Vercel 部署 logs
- 执行 E2E 自动化测试
- 生成部署摘要报告

**主要脚本**:
```bash
# 拉取 Vercel logs
node scripts/ci/fetch-logs.js \
  --deployment-url "https://cxfi-mvp.vercel.app" \
  --deployment-id "dpl_xxxxx" \
  --token "$VERCEL_TOKEN"

# 执行 E2E 测试
DEPLOYMENT_URL=https://cxfi-mvp.vercel.app \
  node scripts/ci/run-e2e-tests.js

# 生成部署摘要
node scripts/ci/generate-summary.js
```

**自动化流程**:
- 每次 push 到 main 触发 GitHub Actions
- 自动部署到 Vercel
- 拉取部署 logs 并 commit 到 logs/ 目录
- 执行 E2E 测试验证部署
- 生成并显示部署摘要

**查看详情**: [docs/ci-cd-spec.md](../docs/ci-cd-spec.md)

---

### 🗄️ 数据库操作
**目录**: `scripts/db/`

Supabase 数据库管理脚本：
- 测试连接
- 执行迁移

**查看详情**: [db/README.md](./db/README.md)

**快速开始**:
```bash
# 测试连接
npm run test:supabase

# 执行迁移
npm run db:migrate
```

---

### 🛠️ 管理工具
**目录**: `scripts/admin/`

管理和维护工具（计划中）：
- CSV 导入
- 报表生成
- 数据验证

**查看详情**: [admin/README.md](./admin/README.md)

**状态**: 🚧 开发中

---

## 🚀 常见工作流

### 工作流 1: 首次设置

```bash
# 1. 测试 Supabase 连接
npm run test:supabase

# 2. 执行数据库迁移
npm run db:migrate

# 3. 生成 Solana Treasury
tsx scripts/solana/01-generate-treasury.ts

# 4. 获取测试 SOL
# 访问 https://faucet.solana.com/

# 5. 验证设置
tsx scripts/solana/03-query-nft.ts --wallet <your-treasury-address>
```

### 工作流 2: 测试完整 NFT 生命周期

```bash
# 1. 铸造 NFT
tsx scripts/solana/02-mint-nft.ts --tonnes 10.0 --project "Solar Farm Kenya"

# 2. 查询 NFT 详情
tsx scripts/solana/03-query-nft.ts

# 3. 销毁 NFT（碳抵换）
tsx scripts/solana/04-burn-nft.ts --reason "Annual carbon offset"

# 4. 验证已销毁
tsx scripts/solana/03-query-nft.ts
```

### 工作流 3: 批量操作测试

```bash
# 铸造多个不同规格的 NFT
tsx scripts/solana/02-mint-nft.ts --tonnes 1.0 --project "Project A"
tsx scripts/solana/02-mint-nft.ts --tonnes 5.0 --project "Project B"
tsx scripts/solana/02-mint-nft.ts --tonnes 10.0 --project "Project C"

# 查看钱包中的所有 NFT
tsx scripts/solana/03-query-nft.ts --wallet <treasury-address>
```

---

## 📦 依赖包

这些脚本使用以下主要依赖：

```json
{
  "@solana/web3.js": "^1.98.4",
  "@metaplex-foundation/js": "^0.20.1",
  "@metaplex-foundation/umi": "^1.4.1",
  "@supabase/supabase-js": "^2.39.0",
  "tsx": "^4.20.6",
  "pg": "^8.16.3",
  "dotenv": "^16.3.1"
}
```

所有依赖已在项目根目录的 `package.json` 中配置。

---

## 🔧 环境变量

脚本需要以下环境变量（在 `.env.local`）：

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
DATABASE_URL=postgresql://postgres.xxxxx:password@...

# Solana (生成后添加)
SOLANA_TREASURY_PRIVATE_KEY=[1,2,3,...]
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
```

---

## 🎓 学习资源

### Solana 开发
- [Solana 官方文档](https://docs.solana.com/)
- [Metaplex 文档](https://docs.metaplex.com/)
- [Solana Cookbook](https://solanacookbook.com/)

### Supabase
- [Supabase 文档](https://supabase.com/docs)
- [PostgreSQL 教程](https://www.postgresqltutorial.com/)

### TypeScript
- [tsx - TypeScript 执行器](https://github.com/esbuild-kit/tsx)

---

## ⚠️ 重要提醒

### 安全性

1. **永远不要提交私钥**
   - `treasury-keypair.json` 必须在 `.gitignore` 中
   - `.env.local` 必须在 `.gitignore` 中

2. **使用 Devnet 测试**
   - 所有脚本默认使用 Solana Devnet
   - 切换到 Mainnet 前请仔细检查

3. **备份重要数据**
   - Treasury keypair
   - Mint addresses
   - 交易签名

### 测试网络

- **Solana Devnet**: 免费测试 SOL，数据可能定期清空
- **Solana Mainnet**: 真实 SOL，谨慎操作

### 交易费用

- Devnet: 免费（从 faucet 获取）
- Mainnet:
  - Mint NFT: ~0.01 SOL
  - Transfer: ~0.000005 SOL
  - Burn: ~0.000005 SOL

---

## 🐛 故障排除

### 问题 1: `tsx command not found`

**解决方案**:
```bash
npm install tsx --save-dev
# 或
npx tsx scripts/solana/01-generate-treasury.ts
```

### 问题 2: `insufficient funds`

**解决方案**:
```bash
# 查询余额
tsx scripts/solana/03-query-nft.ts --wallet <your-address>

# 获取测试 SOL
# 访问 https://faucet.solana.com/
```

### 问题 3: Database connection failed

**解决方案**:
```bash
# 检查环境变量
npm run test:supabase

# 确认 .env.local 配置正确
cat .env.local | grep SUPABASE
```

### 问题 4: Transaction timeout

**解决方案**:
- Solana Devnet 可能不稳定
- 等待 1-2 分钟后重试
- 检查网络状态: https://status.solana.com/

---

## 🤝 贡献

添加新脚本时，请：

1. 选择正确的目录 (`solana/`, `db/`, `admin/`)
2. 使用 TypeScript (`.ts`) 文件
3. 添加详细的注释和使用说明
4. 更新相应目录的 README.md
5. 在脚本顶部添加 shebang: `#!/usr/bin/env tsx`

---

## 📞 需要帮助？

- 查看各子目录的 README
- 查看 `docs/` 目录的架构文档
- 检查 Solana Explorer 的交易详情

---

**Happy Scripting! 🚀**
