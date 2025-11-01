# CI/CD 實作路線圖

## 🎯 現在的狀況

### ✅ 第一次部署 (V1 - 基礎版本)

**正在執行**: https://github.com/Foundry-Trust/cxfi-mvp/actions

**目的**: 驗證基本 CI/CD 流程可行

**包含功能**:
- ✅ GitHub Actions workflows
- ✅ Vercel 自動部署
- ✅ 基礎 E2E 測試 (使用 fetch)
- ✅ Logs 收集
- ✅ 部署摘要生成

**限制**:
- ⚠️ E2E 測試只用 HTTP fetch，沒有真實瀏覽器
- ⚠️ 沒有截圖功能
- ⚠️ Logs 用時間戳組織，不是 commit ID
- ⚠️ 沒有 error logs 過濾
- ⚠️ 沒有 debug 模式

---

## 🚀 V2 版本 (增強版 - 已準備好)

### 新增腳本

```
scripts/ci/
├── run-e2e-tests.js          # V1: 簡單版本 (當前使用)
├── run-e2e-tests-mcp.js      # V2: 使用 chrome-devtools-mcp
├── fetch-logs.js             # V1: 時間戳組織
├── fetch-logs-v2.js          # V2: Commit ID 組織
├── debug-e2e.js              # V2: 互動式 debug
└── generate-summary.js       # 通用
```

### V2 架構

#### Case 1: Push 觸發的 CI/CD
```
git push → GitHub Actions
  ↓
├─ Deploy to Vercel
├─ Fetch logs (V2)
│   └─ logs/{commit-id}/
│       ├─ deployment.json       # 部署資訊 + Git info
│       ├─ build.log             # Build logs
│       ├─ runtime.log           # 完整 runtime logs
│       ├─ error.log             # 過濾出的 errors
│       └─ index updated
│
├─ E2E Test (MCP)
│   ├─ chrome-devtools-mcp 開啟真實瀏覽器
│   ├─ 測試所有頁面
│   ├─ 截圖到 logs/{commit-id}/screenshots/
│   ├─ 收集 console errors → console-errors.json
│   ├─ 收集 network errors
│   └─ e2e-test-results.json
│
└─ Generate Summary
    └─ logs/{commit-id}/summary.md
```

#### Case 2: Debug 模式
```bash
npm run debug:e2e

互動選單：
1. Navigate to page
2. Take screenshot
3. Get page snapshot
4. List console messages
5. List network requests
6. Execute custom script
7. Pull Vercel logs
0. Exit

結果保存在: logs/debug/
```

### Logs 結構 (V2)

```
logs/
├── index.json               # 所有部署的索引
├── 4abc8bb/                 # commit ID
│   ├── deployment.json      # 部署資訊 + Git info
│   ├── build.log
│   ├── runtime.log
│   ├── error.log            # 過濾出的 errors
│   ├── console-errors.json  # 瀏覽器 console errors
│   ├── e2e-test-results.json
│   ├── screenshots/
│   │   ├── landing-page.png
│   │   ├── admin-page.png
│   │   ├── registry-page.png
│   │   └── error-*.png      # 失敗時的截圖
│   └── summary.md
├── a1b2c3d/
│   └── ...
├── debug/                   # Debug 模式輸出
│   ├── screenshots/
│   ├── snapshot.txt
│   ├── console-messages.json
│   └── network-requests.json
└── latest -> 4abc8bb        # Symlink 指向最新
```

### 新增 NPM Scripts

```json
{
  "e2e": "node scripts/ci/run-e2e-tests.js",
  "e2e:mcp": "node scripts/ci/run-e2e-tests-mcp.js",
  "debug:e2e": "node scripts/ci/debug-e2e.js"
}
```

---

## ⏳ 接下來的步驟

### 1. 等待第一次部署完成 (5-7 分鐘)

**檢查點**:
- [ ] GitHub Actions 全部綠色勾勾
- [ ] Vercel 部署成功
- [ ] logs/ 目錄有新的時間戳目錄
- [ ] `logs/latest/summary.md` 顯示結果

### 2. 驗證基礎流程

**確認**:
```bash
# 查看部署結果
cat logs/latest/summary.md

# 查看 E2E 測試結果
cat logs/latest/e2e-test-results.json

# 檢查 Vercel deployment
open https://cxfi-mvp.vercel.app
```

### 3. 整合 MCP SDK

**需要做的**:
```bash
# 安裝 MCP SDK (如果需要)
npm install @modelcontextprotocol/sdk

# 或使用現有的 MCP server
# (你已經有 chrome-devtools-mcp 和 puppeteer-mcp)
```

**修改腳本**:
- `run-e2e-tests-mcp.js` 中的 `executeMcpCommand()` 函數
- 從 mock 改為真實的 MCP client 調用
- 整合你現有的 MCP tools

### 4. 推送 V2 版本

**更新 workflow**:
```yaml
# .github/workflows/deploy.yml
- name: Run E2E tests
  run: node scripts/ci/run-e2e-tests-mcp.js  # 改用 MCP 版本

- name: Fetch Vercel Logs
  run: node scripts/ci/fetch-logs-v2.js  # 改用 V2 版本
    --commit-id "${{ github.sha }}"       # 傳入 commit ID
```

**Commit & Push**:
```bash
git add .
git commit -m "feat: upgrade to V2 CI/CD with MCP integration"
git push origin main
```

---

## 🔧 MCP 整合要點

### 方案 A: 使用現有的 MCP tools

你已經有 `mcp__chrome-devtools__*` 工具可用。需要：

1. **確認 MCP server 在 CI 環境中運行**
   - 可能需要在 GitHub Actions 中啟動 MCP server
   - 或使用 headless Chrome

2. **調用 MCP tools**
   ```javascript
   // 替換現在的 mock 實作
   async function executeMcpCommand(toolName, params) {
     // 使用你的 MCP client
     const result = await mcpClient.call(toolName, params);
     return result;
   }
   ```

### 方案 B: 先用 Playwright

如果 MCP 整合複雜，可以先用 Playwright：

```bash
npm install -D playwright

# 使用 Playwright 實作真實瀏覽器測試
# 之後再遷移到 MCP
```

---

## 📊 功能比較

| 功能 | V1 (當前) | V2 (準備好) |
|------|-----------|-------------|
| 自動部署 | ✅ | ✅ |
| E2E 測試 | ⚠️ 簡單 HTTP | ✅ 真實瀏覽器 (需整合) |
| 截圖 | ❌ | ✅ |
| Console errors | ❌ | ✅ |
| Network errors | ❌ | ✅ |
| Logs 組織 | ⚠️ 時間戳 | ✅ Commit ID |
| Error logs 過濾 | ❌ | ✅ |
| Debug 模式 | ❌ | ✅ |
| Logs 索引 | ❌ | ✅ |

---

## 🎯 目標

**短期** (今天):
- ✅ V1 基礎流程驗證成功
- ✅ V2 腳本準備完成
- ⏳ MCP SDK 整合

**中期** (本週):
- ✅ V2 完全運作
- ✅ 真實瀏覽器測試
- ✅ 完整 logs 收集

**長期**:
- Performance 監控
- Visual regression testing
- Automated rollback on failure

---

## 📞 現在做什麼？

1. **觀察第一次部署**: https://github.com/Foundry-Trust/cxfi-mvp/actions
2. **等待完成** (約 5-7 分鐘)
3. **驗證基本流程可行**
4. **討論 MCP 整合方案**
5. **推送 V2 版本**

---

**更新時間**: 2025-10-27
**狀態**: V1 執行中，V2 準備就緒
