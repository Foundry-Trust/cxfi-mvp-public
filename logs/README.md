# Deployment Logs

這個目錄存放每次 Vercel 部署的完整 logs 和測試結果。

## 目錄結構

```
logs/
├── README.md                   # 本文件
├── .gitignore                  # Git 追蹤規則
├── 2025-10-27-14-30-45/        # 部署時間戳目錄
│   ├── deployment.json         # Vercel deployment 詳細資訊
│   ├── build.log               # Build 階段 logs
│   ├── runtime.log             # Runtime logs
│   ├── e2e-test-results.json   # E2E 測試結果
│   ├── screenshots/            # 測試截圖
│   │   ├── landing-page.png
│   │   ├── admin-page.png
│   │   └── error-*.png
│   └── summary.md              # 本次部署摘要報告
└── latest -> 2025-10-27-14-30-45/  # Symlink 指向最新部署
```

## 檔案說明

### deployment.json
包含 Vercel deployment 的完整資訊：
- Deployment ID 和 URL
- Commit hash 和訊息
- 建置時間和狀態
- Creator 資訊

### build.log
Build 階段的完整 console 輸出，包括：
- npm install 過程
- TypeScript 編譯
- Next.js build 輸出
- 錯誤和警告

### runtime.log
部署後的 runtime logs，記錄：
- HTTP 請求 (method, path, status, duration)
- Server-side errors
- API route 執行資訊

### e2e-test-results.json
E2E 測試的結構化結果：
```json
{
  "timestamp": "2025-10-27T14:35:00.000Z",
  "deploymentUrl": "https://cxfi-mvp-abc123.vercel.app",
  "tests": [
    {
      "name": "Landing Page Load",
      "status": "pass",
      "duration": 1234,
      "screenshot": "screenshots/landing-page.png"
    }
  ],
  "summary": {
    "total": 5,
    "passed": 4,
    "failed": 1,
    "skipped": 0
  }
}
```

### screenshots/
測試過程中的截圖：
- 正常流程的截圖 (landing-page.png, admin-page.png...)
- 錯誤情況的截圖 (error-*.png)

### summary.md
人類可讀的摘要報告，包含：
- 部署資訊概覽
- Build 狀態
- E2E 測試結果摘要
- 發現的問題清單
- 下一步建議

## Git 追蹤策略

### 追蹤的檔案
- ✅ `deployment.json` - 關鍵部署資訊
- ✅ `summary.md` - 人類可讀摘要
- ✅ `e2e-test-results.json` - 測試結果
- ✅ `screenshots/error-*.png` - 錯誤截圖

### 不追蹤的檔案
- ❌ `build.log` - 太大，存在 GitHub Actions artifacts
- ❌ `runtime.log` - 動態變化，存在 artifacts
- ❌ `screenshots/*.png` (除了 error-*.png) - 佔空間

完整規則見 `.gitignore`。

## 使用方式

### 查看最新部署 logs
```bash
cd logs/latest
cat summary.md
```

### 查看特定部署 logs
```bash
cd logs/2025-10-27-14-30-45
cat deployment.json
```

### 查找錯誤
```bash
# 搜尋所有錯誤
grep -r "error" logs/*/summary.md

# 查看失敗的測試
grep -r "failed" logs/*/e2e-test-results.json
```

### 比較兩次部署
```bash
diff logs/2025-10-27-14-30-45/summary.md logs/2025-10-27-15-20-10/summary.md
```

## 自動化流程

Logs 由 GitHub Actions 自動生成和 commit：

1. **觸發**: 每次 push 到 main 分支
2. **收集**: GitHub Actions 執行 `scripts/ci/fetch-logs.js`
3. **測試**: 執行 E2E 測試並生成結果
4. **Commit**: 自動 commit 到此目錄
5. **通知**: 在 PR 中顯示摘要

## 保留政策

- 保留所有 deployment.json 和 summary.md
- 完整 logs 只保留在 GitHub Actions artifacts (30 天)
- 錯誤截圖永久保留
- 正常截圖不 commit 到 git

## 手動操作

### 手動拉取 logs
```bash
node scripts/ci/fetch-logs.js \
  --deployment-url "https://cxfi-mvp.vercel.app" \
  --deployment-id "dpl_xxxxx" \
  --token "$VERCEL_TOKEN"
```

### 手動執行 E2E 測試
```bash
DEPLOYMENT_URL=https://cxfi-mvp.vercel.app \
  node scripts/ci/run-e2e-tests.js
```

### 手動生成 summary
```bash
node scripts/ci/generate-summary.js
```

## 疑難排解

### 問題: logs/ 目錄太大
**原因**: 累積太多完整 logs
**解決**:
```bash
# 清理舊的完整 logs (保留 summaries)
find logs/ -name "*.log" -mtime +30 -delete
```

### 問題: symlink 失效
**原因**: latest symlink 可能在不同 OS 不相容
**解決**:
```bash
rm logs/latest
ln -s $(ls -t logs/ | grep -E '^[0-9]' | head -1) logs/latest
```

---

**文檔版本**: 1.0
**最後更新**: 2025-10-27
