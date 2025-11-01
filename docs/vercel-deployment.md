# Vercel Deployment Guide

## ✅ Step 1: Push to GitHub (完成)

Code 已經 push 到 GitHub:
- Repository: `Foundry-Trust/cxfi-mvp`
- Branch: `main`
- Latest commit: Next.js UI implementation

---

## 🚀 Step 2: Connect to Vercel

### 2.1 訪問 Vercel
```
https://vercel.com/new
```

### 2.2 Import GitHub Repository
1. 點擊「Import Git Repository」
2. 選擇 **Foundry-Trust/cxfi-mvp**
3. 點擊「Import」

### 2.3 Configure Project

**Framework Preset:** Next.js (自動偵測)

**Root Directory:** `./` (保持預設)

**Build Settings:**
```bash
Build Command:    npm run build
Output Directory: .next
Install Command:  npm install
```

**Node.js Version:** 20.x (建議)

---

## 🔐 Step 3: Environment Variables

在 Vercel Dashboard → Settings → Environment Variables 新增：

### Public Variables (前端可見)
```bash
NEXT_PUBLIC_SUPABASE_URL=https://zftsohsaiqwunqmprsvh.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpmdHNvaHNhaXF3dW5xbXByc3ZoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Mjk4ODQ5OTgsImV4cCI6MjA0NTQ2MDk5OH0.LrOQLWGSJhUfmJLWs-fTlLwevtwTMU4jXkBL2QDa3Q4
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_APP_URL=https://cxfi-mvp.vercel.app
```

### Server-only Variables (後端專用)
```bash
DATABASE_URL=postgresql://postgres:iLoveCxFi2025@db.zftsohsaiqwunqmprsvh.supabase.co:5432/postgres
```

**重要:**
- 每個變數選擇 **Production, Preview, Development** 三個環境都勾選
- Server-only 變數不要加 `NEXT_PUBLIC_` prefix

---

## 📦 Step 4: Deploy

1. 確認設定無誤
2. 點擊「Deploy」
3. 等待 2-3 分鐘 build

**Build Logs 會顯示：**
```
✓ Collecting page data
✓ Generating static pages (5/5)
✓ Collecting build traces
✓ Finalizing page optimization

Route (app)                              Size     First Load JS
┌ ○ /                                    142 B          87.4 kB
├ ○ /admin                               142 B          87.4 kB
├ ○ /calculator                          142 B          87.4 kB
└ ○ /registry                            142 B          87.4 kB
```

---

## ✅ Step 5: Test Deployment

部署成功後你會拿到：
```
https://cxfi-mvp.vercel.app
```

**測試項目：**
- [ ] 首頁載入正常
- [ ] 可以訪問 `/admin`
- [ ] 可以訪問 `/registry`
- [ ] 可以訪問 `/calculator`
- [ ] Tailwind CSS 正常顯示
- [ ] 圖片和樣式正確

---

## 🌍 Step 6: Setup Custom Domain (cxfi.earth)

### 6.1 在 Vercel Dashboard 設定 Domain

1. 進入 Project → Settings → Domains
2. 輸入 `cxfi.earth`
3. 點擊「Add」

Vercel 會提示你需要設定的 DNS records：

```
A Record:
Name: @
Value: 76.76.21.21

CNAME Record:
Name: www
Value: cxfi-mvp.vercel.app
```

### 6.2 在 GoDaddy 設定 DNS

1. 登入 GoDaddy
2. 進入 My Products → cxfi.earth → DNS
3. 新增/修改 records：

**A Record:**
```
Type:  A
Name:  @
Value: 76.76.21.21
TTL:   600 seconds (or default)
```

**CNAME Record:**
```
Type:  CNAME
Name:  www
Value: cxfi-mvp.vercel.app
TTL:   600 seconds (or default)
```

4. 儲存變更

### 6.3 等待 DNS 生效

- 通常需要 **5-10 分鐘**
- 最長可能需要 48 小時（但通常不會）
- Vercel 會自動偵測並配置 SSL

**檢查 DNS 生效：**
```bash
# macOS/Linux
dig cxfi.earth

# 或使用線上工具
https://dnschecker.org/
```

### 6.4 驗證成功

當 DNS 生效後，Vercel 會自動：
- ✅ 配置 SSL 憑證（Let's Encrypt）
- ✅ 啟用 HTTPS
- ✅ 設定 HTTP → HTTPS redirect
- ✅ 設定 www → non-www redirect (or vice versa)

你就可以訪問：
```
https://cxfi.earth
```

---

## 🔄 Step 7: Update Redirect URLs

### 7.1 Supabase Redirect URLs

登入 Supabase Dashboard → Authentication → URL Configuration

**Site URL:**
```
https://cxfi.earth
```

**Redirect URLs (add both):**
```
https://cxfi-mvp.vercel.app/auth/callback
https://cxfi-mvp-*.vercel.app/auth/callback
https://cxfi.earth/auth/callback
https://www.cxfi.earth/auth/callback
http://localhost:3000/auth/callback
```

### 7.2 Google OAuth Redirect URLs

登入 Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client ID

**Authorized JavaScript origins:**
```
https://cxfi.earth
https://www.cxfi.earth
https://cxfi-mvp.vercel.app
http://localhost:3000
```

**Authorized redirect URIs:**
```
https://cxfi.earth/auth/callback
https://www.cxfi.earth/auth/callback
https://cxfi-mvp.vercel.app/auth/callback
http://localhost:3000/auth/callback
```

### 7.3 Update Environment Variable

回到 Vercel Dashboard → Settings → Environment Variables

修改：
```bash
NEXT_PUBLIC_APP_URL=https://cxfi.earth
```

然後點擊右上角「Redeploy」→ 選擇最新的 deployment → 「Redeploy」

---

## 📊 Vercel Dashboard Features

### Analytics
```
https://vercel.com/foundry-trust/cxfi-mvp/analytics
```
- Page views
- Unique visitors
- Top pages

### Deployments
```
https://vercel.com/foundry-trust/cxfi-mvp/deployments
```
- 每次 push 自動產生 preview deployment
- 可以 rollback 到任何版本

### Logs
```
https://vercel.com/foundry-trust/cxfi-mvp/logs
```
- Runtime logs
- Build logs
- Function logs (API routes)

---

## 🔥 Automatic Deployments

從現在開始，每次 push 都會自動部署：

```bash
# 本機改 code
git add .
git commit -m "feat: add new feature"
git push origin main

# Vercel 自動偵測 → build → deploy (30 秒)
# 你會收到 email 通知
```

**Preview Deployments:**
- 每個 PR 會自動產生 preview URL
- 格式：`https://cxfi-mvp-git-<branch>-foundry-trust.vercel.app`
- 可以在 PR 合併前測試

---

## ⚠️ Common Issues

### Issue 1: Build Failed
**原因:** TypeScript errors 或 missing dependencies

**解決:**
```bash
# 本機先測試 build
npm run build

# 如果成功，再 push
git push origin main
```

### Issue 2: OAuth Redirect Error
**原因:** Redirect URL 沒設定

**解決:**
- 檢查 Supabase redirect URLs
- 檢查 Google OAuth redirect URIs
- 確認 `NEXT_PUBLIC_APP_URL` 正確

### Issue 3: Environment Variables Not Working
**原因:** 沒選擇正確的環境

**解決:**
- Vercel Dashboard → Settings → Environment Variables
- 確認每個變數都勾選 Production, Preview, Development
- Redeploy after changes

### Issue 4: Custom Domain Not Working
**原因:** DNS 還沒生效

**解決:**
- 使用 `dig cxfi.earth` 檢查
- 使用 https://dnschecker.org/ 檢查全球 DNS
- 等待 5-30 分鐘

---

## 📝 Next Steps After Deployment

1. ✅ 測試所有頁面
2. ✅ 測試 Google OAuth (目前只有 UI，還沒整合)
3. ⏳ 整合 Supabase Auth
4. ⏳ 連接 Admin form 到 Supabase
5. ⏳ 從 Supabase 讀取 Registry 資料
6. ⏳ Phase 2: Solana integration

---

## 🎉 Success Checklist

- [ ] Vercel project created
- [ ] Environment variables configured
- [ ] First deployment successful
- [ ] All pages accessible
- [ ] Custom domain `cxfi.earth` configured
- [ ] DNS propagated
- [ ] SSL certificate active
- [ ] Supabase redirect URLs updated
- [ ] Google OAuth redirect URIs updated
- [ ] Automatic deployments working

---

**Deployment URL (current):** https://cxfi-mvp.vercel.app
**Target URL:** https://cxfi.earth

準備好了嗎？讓我們開始部署！🚀
