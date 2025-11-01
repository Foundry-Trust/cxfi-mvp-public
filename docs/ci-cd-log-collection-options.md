# CI/CD Log Collection 方案比較

## 方案 A: GitHub Actions 自動 commit logs 回 repository

```
git push → GitHub Actions
         ↓
      1. Deploy to Vercel
      2. Run E2E tests + screenshots
      3. Fetch Vercel logs
      4. Collect all to logs/{commit-id}/
      5. git add logs/ && git commit && git push
         ↓
本地: 需要手動 git pull
```

### 優點
- ✅ Logs 永久保存在 git history
- ✅ 團隊成員都能看到
- ✅ 簡單，不需要本地常駐進程
- ✅ 可追溯，可 blame

### 缺點
- ❌ 會產生額外的 commit（污染 history）
- ❌ 需要手動 git pull 才能看到
- ❌ Large files 可能會讓 repo 變大
- ❌ 需要處理 .gitignore（選擇性追蹤）

### 適用場景
- 團隊協作，需要共享 logs
- 需要 audit trail
- 願意接受額外的 commits

---

## 方案 B: 本地 post-push hook 主動輪詢拉取

```
git push → trigger .git/hooks/post-push
         ↓
      本地腳本:
      1. 取得 commit ID
      2. 輪詢 GitHub Actions 狀態 (gh run watch)
      3. 等待完成後用 gh CLI 拉 logs
      4. 用 vercel CLI 拉 logs
      5. 存到本地 logs/{commit-id}/
         ↓
      直接在本地可見，不用 pull
```

### 優點
- ✅ 不污染 git history
- ✅ Logs 立即在本地可見
- ✅ 完全自動化，push 完就等著
- ✅ 可以實時顯示進度

### 缺點
- ❌ 需要本地 git hook 設定
- ❌ 每個開發者都要設定
- ❌ Logs 只在本地，不共享
- ❌ 如果本地斷網/關機會錯過

### 適用場景
- 個人開發
- 不想污染 git history
- 本地環境穩定

---

## 方案 C: 混合方案 (推薦)

```
git push → .git/hooks/post-push
         ↓
      1. 立即顯示: "📁 Logs: logs/{commit-id}/"
      2. 顯示: "⏳ Watching CI/CD progress..."
      3. 實時顯示 GitHub Actions 進度
         ↓
      GitHub Actions (背景執行):
      - Deploy to Vercel
      - Run E2E tests
      - Collect logs → commit to logs/{commit-id}/
      - Push back to repo
         ↓
      本地 hook 檢測到遠端新 commit:
      - 自動 git pull
      - 顯示: "✅ Logs collected: logs/{commit-id}/"
```

### 優點
- ✅ 立即知道 log 路徑
- ✅ 實時進度反饋
- ✅ Logs 保存在 repo（可共享）
- ✅ 自動 pull，不需手動操作
- ✅ 結合兩者優點

### 缺點
- ⚠️ 設定稍複雜（需要 git hook + GitHub Actions）
- ⚠️ 仍會產生額外的 commit

### 實現細節

**本地 post-push hook** (`/.git/hooks/post-push`):
```bash
#!/bin/bash
COMMIT_ID=$(git rev-parse HEAD)
LOG_DIR="logs/${COMMIT_ID:0:7}"

echo "📁 Logs will be saved to: $LOG_DIR/"
echo "⏳ CI/CD is running..."
echo "   View status: npm run ci:status"
echo ""

# 背景監控 (optional)
node scripts/ci/watch-and-pull.js $COMMIT_ID &
```

**GitHub Actions workflow** (已有):
```yaml
- name: Collect logs and commit
  run: |
    git config user.name "github-actions[bot]"
    git config user.email "github-actions[bot]@users.noreply.github.com"
    git add logs/
    git commit -m "chore: add deployment logs for ${{ github.sha }}"
    git push
```

**本地監控腳本** (`scripts/ci/watch-and-pull.js`):
```javascript
// 輪詢 GitHub Actions 狀態
// 完成後自動 git pull
// 顯示 logs 已收集完成
```

---

## 方案 D: 純本地拉取 (最簡單)

```
git push → (GitHub Actions 只做 deploy)
         ↓
      稍後手動執行:
      npm run ci:fetch-logs
         ↓
      腳本自動:
      1. 檢測最新 commit
      2. 找到對應的 GitHub Actions run
      3. 用 gh CLI 拉 logs
      4. 用 vercel CLI 拉 logs
      5. 存到 logs/{commit-id}/
```

### 優點
- ✅ 最簡單，不需要 hooks
- ✅ 不污染 git history
- ✅ 完全本地控制
- ✅ 可以只拉需要的 logs

### 缺點
- ❌ 需要手動執行命令
- ❌ Logs 不共享
- ❌ 不夠自動化

---

## 推薦方案總結

### 個人開發 → 方案 B 或 D
- 如果你想要自動化：**方案 B**
- 如果你可以手動執行：**方案 D**

### 團隊協作 → 方案 C
- 最佳平衡：自動化 + 共享 + 實時反饋

### 你的情況
根據你的 CI/CD roadmap，你已經規劃了 GitHub Actions 會 commit logs 回來，所以：

**推薦：方案 C (混合方案)**

1. GitHub Actions 負責收集和 commit logs
2. 本地 post-push hook 顯示路徑和進度
3. 自動 pull 下來

這樣你 push 完就知道 logs 在哪，也不用手動操作。
