# CI/CD 設定指南

這份指南將帶你完成 CxFi MVP CI/CD 自動化框架的設定。

---

## 📋 前置需求

- ✅ GitHub repository 已建立
- ✅ Vercel 專案已部署
- ✅ Vercel CLI 已安裝 (`npm install -g vercel`)
- ✅ 有 Vercel 帳號存取權限

---

## 🔐 Step 1: 獲取 Vercel 認證資訊

### 1.1 獲取 Vercel API Token

1. 訪問 https://vercel.com/account/tokens
2. 點擊「Create Token」
3. 設定：
   - **Token Name**: `GitHub Actions CI/CD`
   - **Scope**: Full Account
   - **Expiration**: No Expiration (建議) 或 Custom
4. 點擊「Create」
5. **立即複製 token**（只會顯示一次！）

```
範例: v1t_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 1.2 獲取 Vercel Project IDs

**方法 1: 使用 Vercel CLI（推薦）**

```bash
# 在專案目錄執行
cd /path/to/cxfi-mvp
vercel link

# 查看生成的 IDs
cat .vercel/project.json
```

輸出範例：
```json
{
  "projectId": "prj_bNxJwCCpmySIoX6k0D5KPZyZPADw",
  "orgId": "team_ZnxWrdrLAU13RmmHsVl1jwvv"
}
```

**方法 2: 從 Vercel Dashboard 獲取**

1. 訪問 https://vercel.com/[your-username]/cxfi-mvp/settings
2. **Project ID**: 在 General 頁面最上方
3. **Org/Team ID**: 從 Team Settings 或 URL 中獲取

---

## 🔧 Step 2: 設定 GitHub Secrets

### 2.1 添加 Secrets

訪問你的 GitHub repository：

```
https://github.com/[username]/cxfi-mvp/settings/secrets/actions
```

點擊「New repository secret」，逐一添加以下 secrets：

| Secret Name | Value | 說明 |
|------------|-------|------|
| `VERCEL_TOKEN` | `v1t_xxx...` | Step 1.1 獲取的 token |
| `VERCEL_ORG_ID` | `team_xxx...` | Step 1.2 獲取的 orgId |
| `VERCEL_PROJECT_ID` | `prj_xxx...` | Step 1.2 獲取的 projectId |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxx.supabase.co` | 從 .env.local 複製 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGc...` | 從 .env.local 複製 |

### 2.2 驗證 Secrets

設定完成後，你應該看到 5 個 secrets：

![GitHub Secrets](https://github.com/settings/secrets/actions)

✅ VERCEL_TOKEN
✅ VERCEL_ORG_ID
✅ VERCEL_PROJECT_ID
✅ NEXT_PUBLIC_SUPABASE_URL
✅ NEXT_PUBLIC_SUPABASE_ANON_KEY

---

## 📁 Step 3: 檢查檔案結構

確認以下檔案已存在：

```
cxfi-mvp/
├── .github/
│   └── workflows/
│       ├── deploy.yml          ✅ 主要部署 workflow
│       └── pr-preview.yml      ✅ PR 預覽 workflow
├── scripts/
│   └── ci/
│       ├── fetch-logs.js       ✅ 拉取 Vercel logs
│       ├── run-e2e-tests.js    ✅ 執行 E2E 測試
│       └── generate-summary.js ✅ 生成部署摘要
├── logs/
│   ├── .gitignore              ✅ Log 追蹤規則
│   └── README.md               ✅ Logs 說明
└── docs/
    ├── ci-cd-spec.md           ✅ CI/CD 完整規格
    └── ci-cd-setup.md          ✅ 本設定指南
```

---

## 🚀 Step 4: 測試 CI/CD Pipeline

### 4.1 本地測試腳本

在 push 之前，先在本地測試腳本：

```bash
# 測試 E2E 測試腳本
DEPLOYMENT_URL=http://localhost:3000 node scripts/ci/run-e2e-tests.js

# 應該看到類似輸出：
# 🧪 Starting E2E Tests
#    Target: http://localhost:3000
# ✅ Landing Page Load (234ms)
# ✅ Admin Page Auth Check (123ms)
# ...
```

### 4.2 第一次部署測試

現在可以 commit 並 push 來觸發 CI/CD：

```bash
# Commit 所有變更
git add .
git commit -m "feat: setup CI/CD automation framework"
git push origin main
```

### 4.3 觀察 GitHub Actions

1. 訪問 GitHub Actions 頁面：
   ```
   https://github.com/[username]/cxfi-mvp/actions
   ```

2. 你應該看到「Deploy to Vercel & E2E Test」workflow 正在執行

3. 點擊進入查看詳細進度：
   - ✅ Build & Lint
   - ✅ Deploy to Vercel
   - ✅ Collect Deployment Logs
   - ✅ E2E Testing
   - ✅ Generate Report

### 4.4 查看結果

**1. GitHub Actions Summary**
- 在 workflow 執行頁面底部會顯示部署摘要

**2. Logs 已自動 commit**
- 檢查 `logs/` 目錄，應該有新的時間戳目錄
- 查看 `logs/latest/summary.md`

**3. Artifacts**
- 在 workflow 頁面下方可下載：
  - `deployment-logs` - 完整的 deployment logs
  - `e2e-test-results` - 測試結果與截圖
  - `deployment-summary` - 部署摘要

---

## ✅ Step 5: 驗證設定成功

### 檢查清單

完成後，確認以下項目：

- [ ] GitHub Secrets 已全部設定（5 個）
- [ ] 第一次 push 觸發了 GitHub Actions
- [ ] Workflow 全部成功完成（綠色勾勾）
- [ ] `logs/` 目錄有新的部署記錄
- [ ] `logs/latest/summary.md` 顯示測試通過
- [ ] Vercel 上的部署可正常訪問

### 測試自動化流程

```bash
# 做一個小改動測試
echo "# CI/CD Automated" >> README.md
git add README.md
git commit -m "test: verify CI/CD automation"
git push origin main

# 觀察：
# 1. GitHub Actions 自動觸發
# 2. Vercel 自動部署
# 3. Logs 自動拉取並 commit
# 4. E2E 測試自動執行
# 5. 結果顯示在 GitHub Actions
```

---

## 🐛 故障排除

### 問題 1: Workflow 失敗 - "VERCEL_TOKEN not found"

**原因**: GitHub Secrets 未設定或名稱錯誤

**解決**:
1. 檢查 Secrets 名稱完全一致（區分大小寫）
2. 確認在正確的 repository 設定
3. Re-run workflow

### 問題 2: Vercel 部署失敗 - "Project not found"

**原因**: VERCEL_PROJECT_ID 或 VERCEL_ORG_ID 錯誤

**解決**:
```bash
# 重新獲取正確的 IDs
vercel link
cat .vercel/project.json

# 更新 GitHub Secrets
```

### 問題 3: E2E 測試失敗 - "ECONNREFUSED"

**原因**: Deployment 尚未完全就緒

**解決**:
- 這是正常的，GitHub Actions 會在部署後等待 30 秒
- 如果持續失敗，增加 `.github/workflows/deploy.yml` 中的等待時間：
  ```yaml
  - name: Wait for deployment to be ready
    run: |
      echo "⏳ Waiting 60 seconds..."
      sleep 60  # 改為 60 秒
  ```

### 問題 4: Logs commit 失敗 - "Permission denied"

**原因**: GitHub Actions 沒有 push 權限

**解決**:
1. 訪問 Repository Settings → Actions → General
2. 找到「Workflow permissions」
3. 選擇「Read and write permissions」
4. 儲存設定

### 問題 5: 本地測試失敗 - "Cannot find module"

**原因**: Node.js 模組未安裝

**解決**:
```bash
npm install
```

---

## 📚 進階設定

### 自訂測試場景

編輯 `scripts/ci/run-e2e-tests.js` 添加更多測試：

```javascript
// 添加新測試
{
  const startTime = Date.now();
  try {
    const apiUrl = `${deploymentUrl}/api/health`;
    const result = await checkUrl(apiUrl);

    if (result.ok) {
      recordTest('API Health Check', 'pass', Date.now() - startTime);
    }
  } catch (error) {
    recordTest('API Health Check', 'fail', Date.now() - startTime, { error: error.message });
  }
}
```

### 添加 Slack 通知

在 `.github/workflows/deploy.yml` 的 `report` job 最後添加：

```yaml
- name: Notify Slack
  if: always()
  uses: slackapi/slack-github-action@v1
  with:
    webhook-url: ${{ secrets.SLACK_WEBHOOK_URL }}
    payload: |
      {
        "text": "Deployment ${{ needs.deploy.outputs.deployment-id }} completed",
        "blocks": [
          {
            "type": "section",
            "text": {
              "type": "mrkdwn",
              "text": "Status: ${{ job.status }}"
            }
          }
        ]
      }
```

### 設定定時測試

創建 `.github/workflows/nightly-e2e.yml`：

```yaml
name: Nightly E2E Tests

on:
  schedule:
    - cron: '0 2 * * *'  # 每天凌晨 2 點執行

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run E2E tests
        env:
          DEPLOYMENT_URL: https://cxfi-mvp.vercel.app
        run: node scripts/ci/run-e2e-tests.js
```

---

## 📖 相關文檔

- [CI/CD 完整規格](./ci-cd-spec.md) - 技術規格與架構設計
- [Logs 說明](../logs/README.md) - Logs 目錄結構與使用
- [Scripts 說明](../scripts/README.md) - 所有腳本的使用指南
- [Vercel CLI 文檔](https://vercel.com/docs/cli)
- [GitHub Actions 文檔](https://docs.github.com/en/actions)

---

## 💡 最佳實踐

1. **定期檢查 Logs**
   - 每次部署後查看 `logs/latest/summary.md`
   - 關注失敗的測試和警告

2. **保持 Secrets 安全**
   - 定期輪換 Vercel token
   - 不要在 code 或 logs 中洩露 secrets

3. **監控 Actions 使用量**
   - GitHub Actions 有月度免費額度
   - 查看使用情況：Settings → Billing → Actions

4. **優化測試速度**
   - Smoke tests 用於 PR preview
   - 完整測試用於 main branch

5. **版本控制 Logs**
   - 只追蹤關鍵摘要，完整 logs 在 artifacts
   - 定期清理舊的 logs 目錄

---

## 🎉 完成！

你的 CI/CD 自動化框架已經設定完成！

**下一步**:
- 開始開發 Google Auth 功能
- Push 後觀察自動部署與測試
- 根據需要調整測試場景

**需要幫助？**
- 查看 [CI/CD 規格文檔](./ci-cd-spec.md)
- 檢查 GitHub Actions logs
- 查看 Vercel deployment logs

---

**文檔版本**: 1.0
**最後更新**: 2025-10-27
**維護者**: CxFi Dev Team
