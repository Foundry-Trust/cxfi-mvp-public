# CxFi MVP - 服務申請與設定指南

## 📋 申請清單總覽（使用 Supabase Auth）

```
✅ 必須立即申請（接下來 30 分鐘）:
├─ 1. Supabase 專案           [5 分鐘] ⭐ 最重要
├─ 2. Google Cloud Console    [10 分鐘] ⭐ 給 Supabase 用
├─ 3. Phantom Wallet           [3 分鐘]
├─ 4. GitHub Repository        [2 分鐘]
└─ 5. Vercel 帳號              [3 分鐘]

⏳ 稍後設定:
└─ 產生 Solana Treasury Keypair
```

---

## 1️⃣ Supabase 專案申請（最重要！）

### 申請步驟

1. **前往** https://supabase.com/dashboard
2. **登入** 使用 GitHub 帳號
3. **建立新專案**:
   - Click "New Project"
   - Organization: 選擇或建立
   - Name: `cxfi-mvp`
   - Database Password: **記下來！** (建議用 1Password 產生)
   - Region: `Northeast Asia (Tokyo)` ← 離台灣最近
   - Pricing Plan: `Free` (夠用)
4. **等待 2-3 分鐘** 專案建立完成

### 取得 Credentials

專案建立後：

1. **API Keys**:
   - Settings → API
   - 複製 `Project URL` → 這是 `NEXT_PUBLIC_SUPABASE_URL`
   - 複製 `anon public` key → 這是 `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - 複製 `service_role` key → 這是 `SUPABASE_SERVICE_ROLE_KEY` ⚠️ 保密！

2. **暫時記錄**（稍後寫入 .env）:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
   ```

### ✅ 完成確認
- [ ] Supabase 專案已建立
- [ ] 三個 API keys 已複製並保存

---

## 2️⃣ Google OAuth 申請

### 為什麼需要？
Supabase Auth 的 Google Provider 需要 Google OAuth Client ID 和 Secret

### 申請步驟

1. **前往** https://console.cloud.google.com/

2. **建立新專案**:
   - Click "Select a project" → "New Project"
   - Project name: `CxFi MVP`
   - Click "Create"

3. **啟用 Google+ API**:
   - APIs & Services → Library
   - 搜尋 "Google+ API"
   - Click "Enable"

4. **建立 OAuth 同意畫面**:
   - APIs & Services → OAuth consent screen
   - User Type: `External`
   - App name: `CxFi`
   - User support email: 你的 email
   - Developer contact: 你的 email
   - Click "Save and Continue"
   - Scopes: 跳過（使用預設）
   - Test users: 加入你的 Google 帳號（POC 階段）
   - Click "Save and Continue"

5. **建立 OAuth Client ID**:
   - APIs & Services → Credentials
   - Click "Create Credentials" → "OAuth Client ID"
   - Application type: `Web application`
   - Name: `CxFi Supabase Auth`
   - Authorized redirect URIs:
     ```
     https://xxxxx.supabase.co/auth/v1/callback
     ```
     ⚠️ 將 `xxxxx` 替換成你的 Supabase Project Ref
     （在 Supabase Dashboard → Settings → API → Project URL 可找到）
   - Click "Create"

6. **複製憑證**:
   - 會顯示 `Client ID` 和 `Client Secret`
   - **不要關閉視窗**，直接進行下一步

### 在 Supabase 設定 Google Provider

1. **回到 Supabase Dashboard**
2. **Authentication → Providers**
3. **找到 Google**，點擊展開
4. **啟用並填入**:
   - Enabled: `ON`
   - Client ID: 貼上剛才的 Google Client ID
   - Client Secret: 貼上剛才的 Google Client Secret
5. **複製 Callback URL**（已自動生成）
6. **Save**

### ✅ 完成確認
- [ ] Google OAuth Client ID 已建立
- [ ] Supabase Google Provider 已啟用
- [ ] 測試用戶已加入 OAuth 同意畫面

---

## 3️⃣ Phantom Wallet 安裝

### 安裝步驟

1. **前往** https://phantom.app/
2. **下載瀏覽器擴充套件**（推薦 Chrome）
3. **建立新錢包**:
   - Click "Create a new wallet"
   - **記下助記詞**（寫在紙上，不要數位化）⚠️ 超重要！
   - 設定密碼
4. **切換到 Devnet**:
   - Click 設定圖示 → Settings
   - Developer Settings → Testnet Mode → `ON`
   - 左上角會顯示 "Devnet"

### 取得測試 SOL

1. **複製你的錢包地址**（點擊地址即可複製）
2. **前往 Faucet**: https://faucet.solana.com/
3. **貼上地址**，選擇 `Devnet`，送出
4. **等待 1-2 秒**，Phantom 會收到 1-2 SOL

### ✅ 完成確認
- [ ] Phantom 已安裝
- [ ] 助記詞已安全保存
- [ ] 已切換到 Devnet
- [ ] 已領取測試 SOL（餘額 > 0）

---

## 4️⃣ GitHub Repository

### 建立步驟

1. **前往** https://github.com/new
2. **填寫資訊**:
   - Repository name: `cxfi-mvp`
   - Description: `Carbon offset NFT platform - RWA Hackathon 2025`
   - Visibility: `Public` ← Hackathon 要求
   - ✅ Add a README file
   - Add .gitignore: `Node`
   - License: `MIT`
3. **Create repository**

### 本機設定

```bash
cd /Users/ydwu/Projects/cxfi-mvp
git init
git remote add origin https://github.com/<your-username>/cxfi-mvp.git
git branch -M main
```

### ✅ 完成確認
- [ ] GitHub repo 已建立
- [ ] 本機已連接到 remote

---

## 5️⃣ Vercel 帳號

### 申請步驟

1. **前往** https://vercel.com/signup
2. **Sign up with GitHub**（推薦，自動整合）
3. **授權** Vercel 存取你的 GitHub

### 暫不部署
現在先申請帳號即可，等程式碼寫好後再部署

### ✅ 完成確認
- [ ] Vercel 帳號已建立
- [ ] 已連接 GitHub

---

## 6️⃣ 產生 Solana Treasury Keypair

### 方式 A: 使用 Node.js（推薦）

稍後在專案初始化後執行：

```typescript
// scripts/generate-treasury.ts
import { Keypair } from '@solana/web3.js';
import fs from 'fs';

const keypair = Keypair.generate();

console.log('Treasury Public Key:', keypair.publicKey.toBase58());
console.log('Private Key (JSON array format):');
console.log(JSON.stringify(Array.from(keypair.secretKey)));

// 寫入檔案（記得加入 .gitignore）
fs.writeFileSync(
  'treasury-keypair.json',
  JSON.stringify(Array.from(keypair.secretKey))
);

console.log('\n✅ Treasury keypair saved to treasury-keypair.json');
console.log('⚠️  請將此檔案加入 .gitignore！');
```

執行：
```bash
npx tsx scripts/generate-treasury.ts
```

### 方式 B: 使用 Solana CLI

```bash
# 安裝 Solana CLI
sh -c "$(curl -sSfL https://release.solana.com/stable/install)"

# 產生 keypair
solana-keygen new --outfile treasury-keypair.json

# 查看公鑰
solana-keygen pubkey treasury-keypair.json
```

### ✅ 完成確認
- [ ] Treasury keypair 已產生
- [ ] 公鑰已記錄
- [ ] `treasury-keypair.json` 已加入 .gitignore

---

## 7️⃣ 建立 .env.local

在專案根目錄建立：

```bash
# .env.local

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Wallet Encryption
# 產生: openssl rand -hex 32
WALLET_ENCRYPTION_KEY=<執行 openssl rand -hex 32 的輸出>

# Solana
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
SOLANA_TREASURY_PRIVATE_KEY=<treasury-keypair.json 的內容>

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 產生 WALLET_ENCRYPTION_KEY

```bash
openssl rand -hex 32
```

複製輸出並貼到 .env.local

### ✅ 完成確認
- [ ] `.env.local` 已建立
- [ ] 所有變數已填入
- [ ] `.env.local` 已加入 .gitignore

---

## 📝 總檢查清單

申請完成後，確認以下項目：

### 🔑 Credentials 已取得
- [ ] Supabase URL
- [ ] Supabase Anon Key
- [ ] Supabase Service Role Key
- [ ] Google OAuth Client ID (已設定在 Supabase)
- [ ] Google OAuth Client Secret (已設定在 Supabase)
- [ ] Wallet Encryption Key
- [ ] Treasury Private Key

### 🛠️ 服務已設定
- [ ] Supabase 專案已建立
- [ ] Supabase Google Provider 已啟用
- [ ] Phantom Wallet 已安裝並切換到 Devnet
- [ ] GitHub repo 已建立
- [ ] Vercel 帳號已申請
- [ ] .env.local 已建立並填入所有值

### 🚀 準備開始 Coding
- [ ] 所有 credentials 已安全保存
- [ ] .gitignore 包含 `.env.local` 和 `treasury-keypair.json`
- [ ] 已有測試 SOL 在 Phantom 錢包

---

## 🎯 下一步

完成所有申請後：

1. **初始化 Next.js 專案**
2. **建立 Supabase Database Schema**
3. **開始開發！**

## 🆘 常見問題

### Q: Supabase 免費額度夠用嗎？
A: 夠！Free tier 包含：
- 500MB 資料庫
- 1GB 儲存空間
- 50,000 月活躍用戶
- POC 階段綽綽有餘

### Q: Google OAuth 同意畫面顯示「未驗證」？
A: 正常！測試階段不需要驗證，只有你加入的測試用戶能登入

### Q: Phantom 錢包的助記詞遺失怎麼辦？
A: 測試用錢包可以重新建立，但正式產品的助記詞絕不能遺失

### Q: Treasury keypair 可以放在 .env 嗎？
A: 可以，但更安全的做法是用 Vercel 的 Environment Variables（加密儲存）

---

## ⏱️ 預估時間

- Supabase 申請: 5 分鐘
- Google OAuth 設定: 10 分鐘
- Phantom 安裝: 3 分鐘
- GitHub repo: 2 分鐘
- Vercel 申請: 3 分鐘
- 產生 keypair: 2 分鐘
- 建立 .env: 3 分鐘

**總計: ~30 分鐘**
