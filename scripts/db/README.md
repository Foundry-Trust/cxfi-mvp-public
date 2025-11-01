# Database Scripts

数据库相关的脚本，用于管理 Supabase PostgreSQL。

## 📋 脚本清单

| 脚本 | 功能 | 用途 |
|------|------|------|
| `migrate.js` | 执行数据库迁移 | 创建表格和触发器 |
| `test-supabase-connection.js` | 测试连接 | 验证 Supabase 配置 |

---

## 🚀 使用方法

### 测试 Supabase 连接

```bash
npm run test:supabase
```

这个脚本会：
- 测试 Supabase 连接
- 检查所有表格是否存在
- 显示每个表格的记录数
- 列出 Storage buckets

**输出示例**:
```
✅ 连接成功！
📊 carbon_reserves 表: 5 筆資料
✅ users: 10 筆資料
✅ nft_mints: 3 筆資料
✅ Storage buckets: 1 個
   - cxfi-nft-assets (public)
```

### 执行数据库迁移

```bash
npm run db:migrate
```

这个脚本会：
- 连接到 Supabase PostgreSQL
- 执行 `db/migrations-all.sql`
- 创建所有表格、索引和触发器
- 显示创建的表格列表

**注意**: 需要在 `.env.local` 中配置 `DATABASE_URL`

---

## 🔧 环境变量

确保 `.env.local` 包含：

```bash
# Supabase API (用于 test-supabase-connection.js)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...

# PostgreSQL (用于 migrate.js)
DATABASE_URL=postgresql://postgres.xxxxx:[password]@...
```

---

## 📚 相关文件

- `db/migrations-all.sql` - 完整的数据库 schema
- `supabase/schema.sql` - Supabase Dashboard 用的 SQL

---

## 💡 下一步

数据库设置完成后：
1. 在 Admin 页面手动新增碳权储备
2. 使用 Solana 脚本铸造 NFT
3. 将 mint address 记录回数据库
