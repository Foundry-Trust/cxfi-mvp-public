# CI/CD 自動化開發與部署框架

## 概述

這份文檔定義了 CxFi MVP 的完整 CI/CD 流程，實現從本地開發到生產部署的全自動化測試與驗證。

### 目標

1. **自動化部署**: 每次 push 到 main 分支自動部署到 Vercel
2. **Log 收集**: 自動拉取並存檔每次部署的完整 logs
3. **E2E 測試**: 使用 chrome-devtools-mcp 進行自動化端到端測試
4. **快速反饋**: 在 PR 中自動顯示測試結果與部署狀態

---

## 整體流程圖

```
┌─────────────────┐
│  git push main  │
└────────┬────────┘
         │
         ↓
┌─────────────────────────────────────────────────────────┐
│            GitHub Actions Triggered                      │
└─────────────────────────────────────────────────────────┘
         │
         ├─→ Job 1: Build & Lint
         │   ├─ npm install
         │   ├─ npm run lint
         │   ├─ npm run test (Jest)
         │   └─ npm run build
         │
         ├─→ Job 2: Deploy to Vercel
         │   ├─ vercel deploy --prod
         │   ├─ 獲取 DEPLOYMENT_ID
         │   ├─ 獲取 DEPLOYMENT_URL
         │   └─ 輸出到 $GITHUB_OUTPUT
         │
         ├─→ Job 3: Collect Deployment Logs
         │   ├─ 等待 deployment ready
         │   ├─ vercel logs $DEPLOYMENT_URL
         │   ├─ 解析並格式化 logs
         │   ├─ 儲存到 logs/YYYY-MM-DD-HH-MM-SS/
         │   │   ├─ deployment.json
         │   │   ├─ build.log
         │   │   ├─ runtime.log
         │   │   └─ summary.md
         │   └─ git commit & push logs
         │
         ├─→ Job 4: E2E Testing (chrome-devtools-mcp)
         │   ├─ 啟動 Chrome DevTools MCP
         │   ├─ 執行測試 scenarios:
         │   │   ├─ Landing page load
         │   │   ├─ Admin page auth
         │   │   ├─ Registry data display
         │   │   ├─ Calculator functionality
         │   │   └─ Google OAuth flow
         │   ├─ 收集測試結果
         │   ├─ 截圖保存
         │   ├─ 拉取最新 runtime logs
         │   └─ 生成測試報告
         │
         └─→ Job 5: Report Results
             ├─ 生成測試摘要
             ├─ 創建 GitHub comment
             ├─ 上傳 artifacts:
             │   ├─ test-results/
             │   ├─ screenshots/
             │   └─ logs/
             └─ 若失敗，標記 deployment

┌─────────────────────────────────────────────────────────┐
│  Results visible in GitHub PR/Commit                     │
│  Logs committed to logs/ directory                       │
└─────────────────────────────────────────────────────────┘
```

---

## Logs 目錄結構

### 目錄架構

```
logs/
├── .gitignore              # 控制 log 檔案追蹤規則
├── README.md               # Logs 說明文檔
├── 2025-10-27-14-30-45/    # 部署時間戳
│   ├── deployment.json     # Vercel deployment 詳細資訊
│   ├── build.log           # Build 階段 logs
│   ├── runtime.log         # Runtime logs (首次檢查)
│   ├── e2e-test-results.json  # E2E 測試結果
│   ├── screenshots/        # 測試截圖
│   │   ├── landing-page.png
│   │   ├── admin-page.png
│   │   └── error-*.png
│   └── summary.md          # 本次部署摘要報告
├── 2025-10-27-15-20-10/
│   └── ...
└── latest -> 2025-10-27-15-20-10/  # Symlink 指向最新部署
```

### 檔案內容規格

#### deployment.json
```json
{
  "id": "dpl_xxxxx",
  "url": "cxfi-mvp-abc123.vercel.app",
  "commit": "d76f0e6...",
  "branch": "main",
  "createdAt": "2025-10-27T14:30:45.000Z",
  "readyAt": "2025-10-27T14:31:20.000Z",
  "buildDuration": 35000,
  "state": "READY",
  "creator": {
    "username": "ydwu"
  },
  "meta": {
    "githubCommitMessage": "feat: implement Google Auth",
    "githubCommitSha": "d76f0e6..."
  }
}
```

#### build.log
```
[14:30:45] Building project...
[14:30:46] Installing dependencies
[14:30:52] Running next build
[14:31:15] ✓ Collecting page data
[14:31:18] ✓ Generating static pages (5/5)
[14:31:20] Build completed successfully
```

#### runtime.log
```
[14:32:01] GET / 200 125ms
[14:32:02] GET /admin 302 12ms (redirect to auth)
[14:32:15] POST /api/admin/reserves 401 8ms (unauthorized)
```

#### summary.md
````markdown
# Deployment Summary

**Date**: 2025-10-27 14:30:45
**Deployment ID**: dpl_xxxxx
**URL**: https://cxfi-mvp-abc123.vercel.app
**Commit**: d76f0e6 - feat: implement Google Auth

## Build Status
✅ Build completed successfully in 35s

## E2E Test Results
✅ Landing page loads correctly
✅ Admin page redirects to auth
✅ Registry displays data
⚠️ Calculator: Minor warning (see logs)
❌ Google OAuth: Failed (timeout)

## Issues Detected
- [ ] OAuth callback timeout after 30s
- [ ] Runtime error in /api/user/profile

## Next Steps
- Investigate OAuth timeout issue
- Check server-side error handling
````

### .gitignore 規則

```gitignore
# Ignore all logs except summaries
logs/**/*.log
logs/**/runtime.log
logs/**/build.log

# Keep these files
!logs/**/deployment.json
!logs/**/summary.md
!logs/**/e2e-test-results.json
!logs/README.md

# Screenshots: keep error screenshots only
logs/**/screenshots/*.png
!logs/**/screenshots/error-*.png
```

**策略**: 只追蹤關鍵資訊，完整 logs 太大不 commit，但保留在 GitHub Actions artifacts

---

## GitHub Actions Workflows

### 1. Main Deploy Workflow (.github/workflows/deploy.yml)

```yaml
name: Deploy to Vercel & Test

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

env:
  VERCEL_ORG_ID: ${{ secrets.VERCEL_ORG_ID }}
  VERCEL_PROJECT_ID: ${{ secrets.VERCEL_PROJECT_ID }}

jobs:
  build:
    name: Build & Lint
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run linter
        run: npm run lint

      - name: Run tests
        run: npm test

      - name: Build project
        run: npm run build

  deploy:
    name: Deploy to Vercel
    needs: build
    runs-on: ubuntu-latest
    outputs:
      deployment-url: ${{ steps.deploy.outputs.url }}
      deployment-id: ${{ steps.deploy.outputs.id }}
    steps:
      - uses: actions/checkout@v4

      - name: Install Vercel CLI
        run: npm install -g vercel@latest

      - name: Pull Vercel Environment
        run: vercel pull --yes --environment=production --token=${{ secrets.VERCEL_TOKEN }}

      - name: Deploy to Vercel
        id: deploy
        run: |
          DEPLOYMENT_URL=$(vercel deploy --prod --token=${{ secrets.VERCEL_TOKEN }})
          echo "url=$DEPLOYMENT_URL" >> $GITHUB_OUTPUT
          DEPLOYMENT_ID=$(vercel inspect $DEPLOYMENT_URL --token=${{ secrets.VERCEL_TOKEN }} | grep "id:" | awk '{print $2}')
          echo "id=$DEPLOYMENT_ID" >> $GITHUB_OUTPUT
          echo "Deployed to: $DEPLOYMENT_URL"

  collect-logs:
    name: Collect Deployment Logs
    needs: deploy
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          token: ${{ secrets.GITHUB_TOKEN }}

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Wait for deployment ready
        run: sleep 30

      - name: Fetch Vercel Logs
        run: |
          node scripts/ci/fetch-logs.js \
            --deployment-url "${{ needs.deploy.outputs.deployment-url }}" \
            --deployment-id "${{ needs.deploy.outputs.deployment-id }}" \
            --token "${{ secrets.VERCEL_TOKEN }}"

      - name: Commit logs to repository
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add logs/
          git commit -m "chore: add deployment logs for ${{ needs.deploy.outputs.deployment-id }}" || echo "No changes"
          git push

  e2e-test:
    name: E2E Testing
    needs: deploy
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Run E2E tests with chrome-devtools-mcp
        env:
          DEPLOYMENT_URL: ${{ needs.deploy.outputs.deployment-url }}
          SUPABASE_URL: ${{ secrets.NEXT_PUBLIC_SUPABASE_URL }}
          SUPABASE_ANON_KEY: ${{ secrets.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
        run: node scripts/ci/run-e2e-tests.js

      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: e2e-test-results
          path: |
            tests/e2e/results/
            logs/latest/screenshots/
          retention-days: 30

      - name: Pull latest runtime logs
        run: |
          node scripts/ci/fetch-logs.js \
            --deployment-url "${{ needs.deploy.outputs.deployment-url }}" \
            --deployment-id "${{ needs.deploy.outputs.deployment-id }}" \
            --token "${{ secrets.VERCEL_TOKEN }}" \
            --runtime-only

  report:
    name: Generate Report
    needs: [deploy, collect-logs, e2e-test]
    runs-on: ubuntu-latest
    if: always()
    steps:
      - uses: actions/checkout@v4

      - name: Download artifacts
        uses: actions/download-artifact@v4

      - name: Generate summary
        run: node scripts/ci/generate-summary.js

      - name: Comment on PR
        if: github.event_name == 'pull_request'
        uses: actions/github-script@v7
        with:
          script: |
            const fs = require('fs');
            const summary = fs.readFileSync('logs/latest/summary.md', 'utf8');
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: summary
            });
```

### 2. PR Preview Workflow (.github/workflows/pr-preview.yml)

```yaml
name: PR Preview & Test

on:
  pull_request:
    types: [opened, synchronize]

jobs:
  preview:
    name: Deploy Preview
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Deploy to Vercel (Preview)
        run: |
          PREVIEW_URL=$(vercel deploy --token=${{ secrets.VERCEL_TOKEN }})
          echo "preview_url=$PREVIEW_URL" >> $GITHUB_OUTPUT

      - name: Comment preview URL
        uses: actions/github-script@v7
        with:
          script: |
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: `🚀 Preview deployed: ${{ steps.preview.outputs.preview_url }}`
            });
```

---

## 腳本實作規格

### scripts/ci/fetch-logs.js

**功能**: 從 Vercel 拉取部署 logs

**參數**:
- `--deployment-url`: Vercel deployment URL
- `--deployment-id`: Deployment ID
- `--token`: Vercel API token
- `--runtime-only`: 只拉取 runtime logs (for E2E 後更新)

**輸出**:
- `logs/TIMESTAMP/deployment.json`
- `logs/TIMESTAMP/build.log`
- `logs/TIMESTAMP/runtime.log`

**核心邏輯**:
```javascript
// 1. 創建時間戳目錄
const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
const logDir = `logs/${timestamp}`;

// 2. 獲取 deployment 資訊
const deployment = await vercel.getDeployment(deploymentId);

// 3. 拉取 build logs
const buildLogs = await vercel.getDeploymentEvents(deploymentId, { type: 'build' });

// 4. 拉取 runtime logs (需等待一段時間後才有資料)
const runtimeLogs = await vercel.getLogs(deploymentUrl, { limit: 100 });

// 5. 儲存檔案
fs.writeFileSync(`${logDir}/deployment.json`, JSON.stringify(deployment, null, 2));
fs.writeFileSync(`${logDir}/build.log`, buildLogs);
fs.writeFileSync(`${logDir}/runtime.log`, runtimeLogs);

// 6. 創建 symlink
fs.symlinkSync(timestamp, 'logs/latest');
```

### scripts/ci/run-e2e-tests.js

**功能**: 使用 chrome-devtools-mcp 執行 E2E 測試

**測試場景**:
1. Landing page 載入測試
2. Admin page auth 檢查
3. Registry 資料顯示測試
4. Calculator 計算邏輯測試
5. Google OAuth 流程測試

**輸出**:
- `logs/latest/e2e-test-results.json`
- `logs/latest/screenshots/*.png`

**核心邏輯**:
```javascript
// 使用 chrome-devtools-mcp 工具
const results = [];

// Test 1: Landing page
const page = await mcp.navigate(deploymentUrl);
const screenshot = await mcp.takeScreenshot();
const snapshot = await mcp.takeSnapshot();
results.push({
  name: 'Landing Page',
  status: snapshot.includes('CxFi') ? 'pass' : 'fail',
  screenshot: 'landing-page.png'
});

// Test 2: Admin auth
await mcp.navigate(`${deploymentUrl}/admin`);
// Check if redirected to auth...

// Test 3: Registry
await mcp.navigate(`${deploymentUrl}/registry`);
// Verify data display...

// 儲存結果
fs.writeFileSync('logs/latest/e2e-test-results.json', JSON.stringify(results, null, 2));
```

### scripts/ci/generate-summary.js

**功能**: 生成部署摘要報告

**輸入**:
- `logs/latest/deployment.json`
- `logs/latest/e2e-test-results.json`
- `logs/latest/build.log`

**輸出**:
- `logs/latest/summary.md`

**內容包含**:
- 部署資訊 (ID, URL, commit)
- Build 狀態
- E2E 測試結果摘要
- 發現的問題清單
- 下一步建議

---

## Vercel API 整合

### 認證

需要在 GitHub Secrets 設定：
- `VERCEL_TOKEN`: Vercel API token
- `VERCEL_ORG_ID`: Organization ID
- `VERCEL_PROJECT_ID`: Project ID

### 關鍵 API Endpoints

```javascript
// 1. 獲取 deployment 資訊
GET https://api.vercel.com/v13/deployments/:id

// 2. 獲取 deployment logs
GET https://api.vercel.com/v2/deployments/:id/events

// 3. 獲取 runtime logs
GET https://api.vercel.com/v2/deployments/:id/logs

// 4. 檢查 deployment 狀態
GET https://api.vercel.com/v13/deployments/:id
```

---

## E2E 測試場景詳細規格

### Scenario 1: Landing Page Load

**目標**: 驗證首頁正確載入

**步驟**:
1. 導航至 `/`
2. 等待頁面載入完成
3. 檢查標題包含 "CxFi"
4. 檢查 Hero section 可見
5. 截圖保存

**預期結果**:
- 頁面在 3 秒內載入
- 無 console errors
- 所有關鍵元素可見

### Scenario 2: Admin Page Auth

**目標**: 驗證 Admin 頁面需要認證

**步驟**:
1. 導航至 `/admin`
2. 檢查是否重導向到登入
3. 或顯示 "Sign in required"

**預期結果**:
- 未登入用戶無法訪問
- 正確的認證提示

### Scenario 3: Registry Data Display

**目標**: 驗證 Registry 顯示 NFT 資料

**步驟**:
1. 導航至 `/registry`
2. 等待資料載入
3. 檢查是否顯示 NFT 卡片
4. 驗證篩選器功能

**預期結果**:
- 資料正確顯示
- 篩選器可互動

### Scenario 4: Calculator

**目標**: 驗證碳足跡計算器

**步驟**:
1. 導航至 `/calculator`
2. 填寫表單 (carKm: 100, flightHours: 2)
3. 點擊計算
4. 檢查結果顯示

**預期結果**:
- 計算結果正確
- 顯示年度碳排放

### Scenario 5: Google OAuth (試運行目標)

**目標**: 驗證 Google 登入流程

**步驟**:
1. 點擊 "Sign in with Google"
2. 檢查重導向至 Google OAuth
3. (暫不測試完整流程，需要真實 Google 帳號)

**預期結果**:
- OAuth URL 正確
- 重導向參數正確

---

## GitHub Secrets 設定清單

需要在 GitHub Repository Settings → Secrets 設定：

```
VERCEL_TOKEN              # Vercel API token
VERCEL_ORG_ID             # Vercel org ID
VERCEL_PROJECT_ID         # Vercel project ID
NEXT_PUBLIC_SUPABASE_URL  # Supabase URL
NEXT_PUBLIC_SUPABASE_ANON_KEY  # Supabase anon key
```

### 如何獲取 Vercel Token:
1. 訪問 https://vercel.com/account/tokens
2. 創建新 token
3. 複製並添加到 GitHub Secrets

### 如何獲取 Vercel IDs:
```bash
# 安裝 Vercel CLI (已安裝)
# 登入
vercel login

# 連結專案
vercel link

# 查看 .vercel/project.json
cat .vercel/project.json
```

---

## Timeline & Milestones

### Phase 1: 基礎設置 (Day 1)
- [x] 規格文檔完成
- [ ] logs/ 目錄結構建立
- [ ] GitHub Actions workflow 基礎
- [ ] Vercel 整合腳本

### Phase 2: E2E 測試 (Day 2)
- [ ] chrome-devtools-mcp 測試腳本
- [ ] 5 個測試場景實作
- [ ] 截圖與結果收集

### Phase 3: Trial Run (Day 3)
- [ ] Commit Google Auth 實作
- [ ] 執行第一次完整 CI/CD
- [ ] 驗證 logs 收集
- [ ] 驗證 E2E 測試

### Phase 4: 優化與監控 (Day 4+)
- [ ] Lighthouse CI 整合
- [ ] Performance 監控
- [ ] 通知系統優化

---

## 成功指標

每次 push 後，應該自動完成：

1. ✅ Code 通過 lint 和 unit tests
2. ✅ 自動部署到 Vercel production
3. ✅ Deployment logs 自動收集並 commit 到 `logs/`
4. ✅ E2E 測試自動執行並生成報告
5. ✅ Runtime logs 在測試後更新
6. ✅ 測試結果顯示在 GitHub PR/commit
7. ✅ 若失敗，能快速定位問題

---

## 疑難排解

### 問題 1: Vercel deployment 卡住
**解決**: 增加 timeout，檢查 build logs

### 問題 2: E2E 測試不穩定
**解決**: 增加 wait time，使用 retry 機制

### 問題 3: Logs 太大無法 commit
**解決**: 調整 .gitignore，只保留摘要

### 問題 4: GitHub Actions 超時
**解決**: 分拆 jobs，並行執行

---

## 附錄

### A. Vercel CLI 常用指令

```bash
# 部署到 production
vercel --prod

# 查看部署資訊
vercel inspect [url]

# 獲取 logs
vercel logs [url] --output=json

# 列出所有部署
vercel ls

# 查看環境變數
vercel env ls
```

### B. chrome-devtools-mcp 常用功能

```javascript
// 導航
await mcp__chrome_devtools__navigate_page({ url })

// 截圖
await mcp__chrome_devtools__take_screenshot({ filePath })

// 快照
await mcp__chrome_devtools__take_snapshot()

// 點擊
await mcp__chrome_devtools__click({ uid })

// 填表
await mcp__chrome_devtools__fill({ uid, value })

// 獲取 console logs
await mcp__chrome_devtools__list_console_messages()

// 獲取網路請求
await mcp__chrome_devtools__list_network_requests()
```

---

**文檔版本**: 1.0
**最後更新**: 2025-10-27
**維護者**: CxFi Dev Team
