# User Stories - CxFi MVP

## Epic 1: 用戶註冊與認證

### US-1.1 Google 登入
**As a** 一般用戶
**I want to** 使用 Google 帳號一鍵登入
**So that** 我不需要記住另一組帳號密碼，降低使用門檻

**Acceptance Criteria:**
- [ ] 首頁顯示「Sign In with Google」按鈕
- [ ] 點擊後跳轉到 Google OAuth 授權頁面
- [ ] 授權成功後自動建立用戶資料
- [ ] 系統自動為新用戶產生託管錢包
- [ ] 登入後顯示用戶頭像和名稱

**Technical Notes:**
- 使用 Supabase Auth (Google provider)
- Redirect URL: `{APP_URL}/auth/callback`
- Auto-create user record via trigger

---

### US-1.2 查看個人資訊
**As a** 已登入用戶
**I want to** 查看我的個人資訊和錢包地址
**So that** 我可以確認帳戶狀態

**Acceptance Criteria:**
- [ ] 訪問 `/?userid=xxx` 顯示會員中心
- [ ] 顯示 Email、會員等級、錢包類型
- [ ] 顯示 Solana 錢包地址（託管錢包）
- [ ] 提供「綁定自己的錢包」選項（Self-Custody，Phase 2）

---

## Epic 2: 管理員功能

### US-2.1 新增碳權儲備
**As an** Admin (yiidtw@gmail.com, sean.yuhsuan.chou@gmail.com)
**I want to** 手動輸入從 UN CDM 採購的碳權資訊
**So that** 系統可以追蹤碳權儲備並準備鑄造 NFT

**Acceptance Criteria:**
- [ ] 只有 Admin 可以訪問 `/admin`
- [ ] 表單包含：UN Certificate ID, 專案名稱, 總噸數, Vintage, 國家, 專案類型, 單價
- [ ] 提交後寫入 `carbon_reserves` 表
- [ ] 自動產生 `reserve_uuid`
- [ ] `available_tonnes` 初始值 = `total_tonnes`

**Technical Notes:**
- RLS policy: 檢查 `auth.uid()` 是否在 admin list
- Insert into: `carbon_reserves` table
- Validation: UN Certificate ID 必須唯一

---

### US-2.2 查看儲備列表
**As an** Admin
**I want to** 查看所有已錄入的碳權儲備
**So that** 我可以追蹤庫存和已鑄造狀態

**Acceptance Criteria:**
- [ ] 顯示所有 reserves 的表格
- [ ] 欄位：Certificate ID, 專案名稱, 總噸數, 可用量, 狀態
- [ ] 可用量 > 0 顯示「可用」，= 0 顯示「已售罄」
- [ ] 統計卡片：總儲備、可用儲備、已鑄造 NFT、已抵換

**Technical Notes:**
- Query: `SELECT * FROM carbon_reserves ORDER BY created_at DESC`
- Stats: Aggregate queries on reserves, mints, offsets

---

### US-2.3 鑄造 NFT (Phase 2)
**As an** Admin
**I want to** 從碳權儲備中鑄造 NFT
**So that** 用戶可以購買碳權

**Acceptance Criteria:**
- [ ] 選擇 reserve 和鑄造噸數
- [ ] 檢查 `available_tonnes` 是否足夠
- [ ] 呼叫 Solana 鑄造 API
- [ ] 自動扣減 `available_tonnes`
- [ ] 記錄 `nft_mints` 表

---

## Epic 3: NFT 市場

### US-3.1 瀏覽碳權 NFT
**As a** 任何訪客
**I want to** 瀏覽所有碳權 NFT
**So that** 我可以了解可購買的碳權

**Acceptance Criteria:**
- [ ] 訪問 `/registry` 顯示 NFT 網格
- [ ] 每個 NFT 顯示：專案名稱, 噸數, 國家, Vintage, UN Certificate ID, NFT Address, 價格, 狀態
- [ ] 篩選器：全部 / 可購買 / 已售出 / 已抵換
- [ ] NFT 卡片使用視覺化設計（綠色漸層背景）

**Technical Notes:**
- Query: `SELECT * FROM nft_mints LEFT JOIN carbon_reserves ON ...`
- Status: `available`, `sold`, `offset`

---

### US-3.2 購買碳權 NFT (Phase 2)
**As a** 已登入用戶
**I want to** 購買碳權 NFT
**So that** 我可以擁有碳權並進行抵換

**Acceptance Criteria:**
- [ ] 點擊「購買」按鈕
- [ ] 確認購買對話框（顯示價格）
- [ ] 使用託管錢包執行轉帳（SOL）
- [ ] NFT 轉移到用戶錢包
- [ ] 記錄 `user_purchases` 表
- [ ] NFT 狀態更新為 `sold`

---

### US-3.3 燃燒 NFT 抵換
**As a** NFT 持有者
**I want to** 燃燒我的 NFT 完成碳抵換
**So that** 我可以獲得碳中和證書

**Acceptance Criteria:**
- [ ] 我持有的 NFT 顯示「燃燒抵換」按鈕
- [ ] 確認對話框（警告：燃燒後無法復原）
- [ ] 執行 Solana burn 交易
- [ ] 記錄 `offset_records` 表（含 tx signature）
- [ ] 生成抵換證書 PDF（含 NFT 資訊、交易證明）

---

## Epic 4: 碳足跡計算器

### US-4.1 計算個人碳足跡
**As a** 任何訪客
**I want to** 輸入我的生活習慣並計算碳排放
**So that** 我可以知道需要抵換多少碳權

**Acceptance Criteria:**
- [ ] 訪問 `/calculator`
- [ ] 表單包含：交通（開車、飛機、大眾運輸）、能源（電、天然氣）、飲食（肉類、乳製品）、廢棄物
- [ ] 點擊「計算」顯示每月和年度碳排放（噸 CO₂）
- [ ] 顯示對照：台灣平均、全球平均、巴黎協定目標
- [ ] 提供「購買碳權抵換」按鈕，連結到 `/registry`

**Technical Notes:**
- 計算公式：
  - 開車：0.12 kg CO₂/km
  - 飛機：90 kg CO₂/hour
  - 大眾運輸：0.04 kg CO₂/km
  - 用電：0.5 kg CO₂/kWh
  - 天然氣：2.0 kg CO₂/m³
  - 肉類：3.3 kg CO₂/meal
  - 乳製品：1.7 kg CO₂/meal
  - 垃圾：0.5 kg CO₂/kg

---

## Epic 5: 會員管理

### US-5.1 查看我的 NFT
**As a** 已登入用戶
**I want to** 查看我持有的所有碳權 NFT
**So that** 我可以管理和抵換

**Acceptance Criteria:**
- [ ] 會員中心顯示「我的碳權 NFT」區塊
- [ ] 顯示所有我持有的 NFT（從 `user_purchases` JOIN `nft_mints`）
- [ ] 每個 NFT 顯示：專案名稱、噸數、購買時間、狀態
- [ ] 如果沒有 NFT，顯示空狀態和「前往市場購買」按鈕

---

### US-5.2 綁定自己的錢包 (Phase 2)
**As a** 已登入用戶
**I want to** 綁定我的 Phantom Wallet
**So that** 我可以使用自己的錢包管理 NFT

**Acceptance Criteria:**
- [ ] 點擊「綁定自己的錢包」
- [ ] 呼叫 Phantom Wallet 連接
- [ ] 驗證簽名
- [ ] 更新 `users.wallet_type = 'self_custody'`
- [ ] 更新 `users.wallet_address`

---

## Phase Roadmap

### Phase 1 (MVP - 現在完成)
- ✅ UI 骨架（Landing, Admin, Registry, Calculator, Member）
- ✅ Database schema
- ✅ Google OAuth setup
- ⏳ Google Auth 前端整合
- ⏳ Admin 表單 → Supabase 寫入
- ⏳ Registry 從 Supabase 讀取
- ⏳ Calculator 結果儲存（optional）

### Phase 2 (Blockchain Integration)
- [ ] Solana Treasury Keypair 產生
- [ ] NFT Minting API (`/api/admin/mint`)
- [ ] NFT Purchase flow
- [ ] NFT Burn/Offset flow
- [ ] 抵換證書生成（PDF）

### Phase 3 (Enhancement)
- [ ] Self-custody wallet 支援
- [ ] 從 Google Sheet 自動導入 reserves
- [ ] Admin dashboard charts (ApexCharts)
- [ ] Email notifications (Supabase + Resend)
- [ ] 抵換歷史頁面

### Phase 4 (Production)
- [ ] Devnet → Mainnet
- [ ] Security audit
- [ ] Performance optimization
- [ ] Real payment integration
