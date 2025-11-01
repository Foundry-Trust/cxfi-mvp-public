# Admin Scripts

管理工具脚本，用于数据导入、报表生成等管理任务。

## 📋 规划中的脚本

| 脚本 | 功能 | 状态 |
|------|------|------|
| `import-csv.ts` | 从 CSV 导入碳权储备 | 计划中 |
| `generate-report.ts` | 生成销售和抵换报表 | 计划中 |
| `backup-data.ts` | 备份重要数据 | 计划中 |
| `verify-integrity.ts` | 验证链上链下数据一致性 | 计划中 |

---

## 🚧 开发中

这个目录目前为空，未来会添加：

### import-csv.ts
从 Google Sheets 导出的 CSV 批量导入碳权储备数据。

**用法** (计划):
```bash
tsx scripts/admin/import-csv.ts reserves.csv
```

### generate-report.ts
生成月度或年度的碳权交易报表。

**用法** (计划):
```bash
tsx scripts/admin/generate-report.ts --month 2025-10
```

### verify-integrity.ts
验证 Supabase 数据库和 Solana 链上数据的一致性。

**用法** (计划):
```bash
tsx scripts/admin/verify-integrity.ts
```

---

## 💡 贡献

如果你需要添加管理脚本，请：
1. 在这个目录创建新的 `.ts` 文件
2. 使用 `tsx` 作为运行器
3. 更新这个 README
