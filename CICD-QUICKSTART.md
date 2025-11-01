# CI/CD 快速開始指南

> ✅ CI/CD 自動化框架已全部建立完成！

## 📁 已建立的檔案

### GitHub Actions Workflows
```
.github/workflows/
├── deploy.yml        # 主要部署 workflow (push to main)
└── pr-preview.yml    # PR 預覽 workflow
```

### CI/CD 腳本
```
scripts/ci/
├── fetch-logs.js       # 拉取 Vercel deployment logs
├── run-e2e-tests.js    # 執行 E2E 測試
└── generate-summary.js # 生成部署摘要報告
```

### Logs 目錄
```
logs/
├── .gitignore    # 只追蹤 JSON 和 summary，不追蹤完整 logs
└── README.md     # Logs 使用說明
```

### 文檔
```
docs/
├── ci-cd-spec.md   # CI/CD 完整技術規格
└── ci-cd-setup.md  # 詳細設定指南（必讀！）
```

---

## 🎯 你現在需要做的事

### Step 1: 設定 GitHub Secrets

訪問: `https://github.com/Foundry-Trust/cxfi-mvp/settings/secrets/actions`

需要添加 5 個 secrets：

#### ✅ 已獲取的 Vercel IDs

```bash
VERCEL_ORG_ID=team_ZnxWrdrLAU13RmmHsVl1jwvv
VERCEL_PROJECT_ID=prj_bNxJwCCpmySIoX6k0D5KPZyZPADw
```

#### ⚠️ 需要你手動獲取的

1. **VERCEL_TOKEN** (必須手動獲取)
   - 訪問: https://vercel.com/account/tokens
   - 點擊「Create Token」
   - 名稱: `GitHub Actions CI/CD`
   - Scope: Full Account
   - 複製 token（只顯示一次！）

2. **NEXT_PUBLIC_SUPABASE_URL**
   - 從你的 `.env.local` 複製:
     ```
     https://zftsohsaiqwunqmprsvh.supabase.co
     ```

3. **NEXT_PUBLIC_SUPABASE_ANON_KEY**
   - 從你的 `.env.local` 複製（eyJhbGc... 開頭的長字串）

### Step 2: 在 GitHub 添加 Secrets

為每個 secret：
1. 點擊「New repository secret」
2. 輸入 Name（完全一致，區分大小寫）
3. 輸入 Value
4. 點擊「Add secret」

完成後應該有 **5 個** secrets。

### Step 3: 允許 GitHub Actions 寫入權限

1. 訪問: `https://github.com/Foundry-Trust/cxfi-mvp/settings/actions`
2. 找到「Workflow permissions」
3. 選擇「Read and write permissions」
4. 儲存

### Step 4: Commit & Push 觸發第一次部署

```bash
git add .
git commit -m "feat: setup CI/CD automation with E2E testing"
git push origin main
```

### Step 5: 觀察自動化流程

1. 訪問 GitHub Actions:
   ```
   https://github.com/Foundry-Trust/cxfi-mvp/actions
   ```

2. 你應該看到「Deploy to Vercel & E2E Test」workflow 開始執行

3. 等待約 3-5 分鐘，觀察：
   - ✅ Build & Lint
   - ✅ Deploy to Vercel
   - ✅ Collect Deployment Logs
   - ✅ E2E Testing
   - ✅ Generate Report

4. 完成後檢查：
   - `logs/` 目錄應該有新的時間戳目錄
   - 查看 `logs/latest/summary.md` 了解部署結果
   - GitHub Actions 頁面會顯示完整摘要

---

## 🎉 成功指標

部署成功後，你應該看到：

1. **GitHub Actions**: 全部綠色勾勾 ✅
2. **Logs 已 commit**: `logs/2025-10-27-XX-XX-XX/` 目錄已建立
3. **Summary 顯示**:
   ```markdown
   # Deployment Summary
   ✅ Build completed successfully
   ✅ Landing Page Load (234ms)
   ✅ Admin Page Auth Check (123ms)
   ...
   ```
4. **Vercel 可訪問**: https://cxfi-mvp.vercel.app 正常運作

---

## 📚 詳細文檔

- **設定指南**: [docs/ci-cd-setup.md](docs/ci-cd-setup.md)
  - 完整的設定步驟
  - 故障排除
  - 進階設定

- **技術規格**: [docs/ci-cd-spec.md](docs/ci-cd-spec.md)
  - 架構設計
  - 流程圖
  - API 規格

- **Scripts 說明**: [scripts/README.md](scripts/README.md)
  - 所有腳本的使用方式
  - 工作流範例

---

## 🔧 本地測試（Optional）

在 push 之前想先測試？

```bash
# 測試 E2E 腳本
DEPLOYMENT_URL=http://localhost:3000 node scripts/ci/run-e2e-tests.js

# 應該看到：
# 🧪 Starting E2E Tests
# ✅ Landing Page Load (234ms)
# ✅ Admin Page Auth Check (123ms)
# ...
```

---

## ❓ 常見問題

### Q: 我設定好 Secrets 了，為什麼還是失敗？

A: 檢查：
1. Secret 名稱是否完全一致（區分大小寫）
2. Token 是否過期或權限不足
3. Workflow permissions 是否設定為 Read and write

### Q: E2E 測試失敗怎麼辦？

A: 這是正常的，第一次部署可能需要更長的等待時間。查看：
1. `logs/latest/summary.md` 查看具體錯誤
2. GitHub Actions logs 查看詳細輸出
3. 確認 Vercel deployment 是否成功

### Q: Logs 沒有自動 commit？

A: 確認：
1. GitHub Actions workflow permissions 已設定為 Read and write
2. Commit message 包含 `[skip ci]` 避免無限循環
3. 查看 workflow logs 中的 "Commit logs" step

---

## 🚀 下一步

CI/CD 設定完成後，你可以：

1. **開發 Google Auth 功能** - 已有基礎框架
2. **每次 push 自動部署** - 完全自動化
3. **查看部署 logs** - 在 `logs/` 目錄
4. **監控測試結果** - E2E 自動執行
5. **調整測試場景** - 編輯 `scripts/ci/run-e2e-tests.js`

---

## 📞 需要幫助？

- 查看 [設定指南](docs/ci-cd-setup.md) 的故障排除章節
- 檢查 GitHub Actions logs
- 查看 Vercel deployment logs

---

**設定完成後，刪除這個檔案即可！**

```bash
rm CICD-QUICKSTART.md
```

---

祝部署順利！🎉
