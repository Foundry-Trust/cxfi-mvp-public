# CxFi MVP - 快速設定指南

## 1️⃣ Vercel 帳號（2 分鐘）

1. **前往**: https://vercel.com/signup
2. **用 GitHub 登入**（推薦，自動整合）
3. 完成！（稍後部署時會用到）

---

## 2️⃣ Phantom Wallet（3 分鐘）

### 安裝

1. **前往**: https://phantom.app/download
2. **選擇 Chrome** 擴充套件
3. **安裝** → 點擊 "Add to Chrome"

### 設定

1. **建立新錢包**
   - 點擊 "Create a new wallet"
   - 設定密碼

2. **記錄助記詞** ⚠️ 超重要！
   - 抄寫在紙上（不要數位化）
   - 妥善保管

3. **切換到 Devnet**
   - 點擊右上角設定圖示
   - Settings → Developer Settings
   - **Testnet Mode** → 開啟
   - 左上角應顯示 "Devnet"

4. **複製錢包地址**
   - 點擊地址即可複製
   - 記錄備用

---

## 3️⃣ GitHub Repository（你自己處理）

1. **前往**: https://github.com/new
2. **填寫**:
   - Repository name: `cxfi-mvp`
   - Description: `Carbon offset NFT platform - RWA Hackathon 2025`
   - Visibility: **Public** ← Hackathon 要求
   - ✅ Add README
   - .gitignore: `Node`
   - License: `MIT`
3. **Create repository**
4. **複製 repo URL** (我們稍後會用到)

---

## 4️⃣ Google OAuth（簡化版 5 分鐘）

### Step 1: Google Cloud Console

1. **前往**: https://console.cloud.google.com/
2. **建立新專案**:
   - 點擊專案選單 → "New Project"
   - Project name: `CxFi MVP`
   - Create

3. **設定 OAuth 同意畫面**:
   - APIs & Services → OAuth consent screen
   - User Type: **External**
   - App name: `CxFi`
   - User support email: 你的 email
   - Developer contact: 你的 email
   - Save and Continue
   - Scopes: 跳過（預設即可）
   - Test users: **加入你的 Google 帳號**
   - Save and Continue

4. **建立 OAuth Client ID**:
   - APIs & Services → Credentials
   - Create Credentials → OAuth Client ID
   - Application type: **Web application**
   - Name: `CxFi Supabase Auth`

   - **Authorized redirect URIs** ← 重要！
     ```
     https://zftsohsaiqwunqmprsvh.supabase.co/auth/v1/callback
     ```

   - Create
   - **記下 Client ID 和 Client Secret**

### Step 2: Supabase 設定（1 分鐘）

1. **前往**: https://supabase.com/dashboard/project/zftsohsaiqwunqmprsvh/auth/providers

2. **找到 Google** → 點擊展開

3. **填入**:
   - Enabled: **ON**
   - Client ID: (貼上 Google 的)
   - Client Secret: (貼上 Google 的)

4. **Save**

5. ✅ 完成！

---

## 5️⃣ Solana Treasury Keypair（我們一起做）

等前面都完成後，我會幫你：
1. 生成 Treasury keypair
2. 領取測試 SOL
3. 寫入 .env.local

---

## 📋 快速檢查清單

### 你現在要做的：
- [ ] 申請 Vercel 帳號（2 分鐘）
- [ ] 安裝 Phantom Wallet（3 分鐘）
- [ ] 切換 Phantom 到 Devnet
- [ ] 建立 GitHub repo（2 分鐘）
- [ ] 申請 Google OAuth（10 分鐘）
- [ ] 在 Supabase 啟用 Google Provider（1 分鐘）

### 完成後告訴我：
- [ ] GitHub repo URL
- [ ] Phantom 錢包地址
- [ ] Google OAuth 設定完成

然後我們一起處理 Solana Treasury！

---

## 💡 小提示

### Phantom 助記詞範例
```
word1 word2 word3 ... word12
```
⚠️ 絕對不要洩露給任何人（包括我）！

### Google OAuth Redirect URI
確保完全一致（包括 https 和結尾的 /callback）：
```
https://zftsohsaiqwunqmprsvh.supabase.co/auth/v1/callback
```

### Vercel
暫時申請帳號即可，部署時我會幫你設定環境變數
