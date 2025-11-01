# 🌍 CxFi - Carbon Offset NFT Platform

> Carbon offset marketplace built on blockchain - RWA Hackathon 2025

CxFi 是一個去中心化碳權抵換平台，讓用戶能夠以 NFT 形式購買、持有和燃燒碳權，完成碳中和承諾。

## 🎯 核心功能

- **碳儲備管理**: 從 UN CDM 平台購買碳權，記錄在鏈上
- **NFT 鑄造**: 將碳權鑄造為 Solana NFT，可交易、可驗證
- **Google 登入**: 無需理解區塊鏈，用 Google 帳號即可使用
- **託管錢包**: 系統自動產生 Solana 錢包，降低使用門檻
- **碳抵換**: 燃燒 NFT 完成碳中和，獲得抵換證書

## 🏗️ 技術架構

- **Frontend**: Next.js + TypeScript + Tailwind CSS
- **Auth**: Supabase Auth (Google OAuth)
- **Database**: Supabase (PostgreSQL)
- **Blockchain**: Solana Devnet/Mainnet
- **NFT Standard**: Metaplex Token Metadata
- **Storage**: Supabase Storage
- **Deployment**: Vercel

## 📁 專案結構

```
cxfi-mvp/
├── prompts/           # AI 系統指令與參賽資訊
├── docs/              # 技術文檔與設定指南
├── db/
│   └── migrations/    # 資料庫 migration 腳本
├── scripts/           # 工具腳本（測試、部署）
├── tests/             # Jest 測試（基礎設施、認證）
├── .env.local         # 環境變數（不進版控）
└── .git/hooks/        # Git hooks（防止敏感資訊外洩）
```

## 🚀 快速開始

### 1. 環境設定

```bash
# 安裝依賴
npm install

# 複製環境變數範本
cp .env.example .env.local

# 編輯 .env.local 填入你的 credentials
```

### 2. 資料庫 Migration

```bash
# 執行 database migrations
node scripts/migrate.js

# 驗證資料庫連接
npm run test:supabase
```

### 3. 執行測試

```bash
# 執行所有測試
npm test

# 測試覆蓋率
npm run test:coverage
```

### 4. 開發

```bash
# 啟動開發伺服器
npm run dev
```

## 🧪 測試

完整的測試套件確保基礎設施穩定：

- ✅ 環境變數驗證
- ✅ Supabase 連接測試
- ✅ Database schema 完整性
- ✅ Google OAuth 設定驗證
- ✅ Row Level Security (RLS)
- ✅ Database triggers & functions

```bash
# 執行測試
npm test

# Watch 模式
npm run test:watch
```

## 📊 資料流程

```
UN 碳權採購 (線下)
    ↓
Google Sheet (人工記錄)
    ↓
Supabase (carbon_reserves)
    ↓
Mint NFT (Solana + Metaplex)
    ↓
用戶購買 (Google Login)
    ↓
燃燒抵換 (碳中和證書)
```

## 🔐 安全性

- **Pre-commit Hook**: 防止敏感資訊（.env, keypairs）被 commit
- **Row Level Security**: 用戶只能存取自己的資料
- **加密儲存**: Custodial wallet 私鑰經過 AES-256 加密
- **OAuth**: 使用 Supabase Auth + Google OAuth 2.0

## 📖 文檔

- [架構設計](docs/architecture.md) - 完整系統架構與資料結構
- [認證系統](docs/auth-architecture.md) - Google OAuth + Custodial Wallet
- [設定指南](docs/setup-guide.md) - 詳細設定步驟
- [快速開始](docs/quick-setup.md) - 5 分鐘快速設定

## 🏆 參賽資訊

參加 **2025 台灣 RWA 黑客松 - 國泰金控賽道**

- 主題: RWA 與金融應用相關區塊鏈解決方案
- 目標: 展示碳權作為 Real World Asset 的鏈上化應用
- 技術亮點: Web2 + Web3 無縫整合、使用者友善

## 🛠️ 開發工具

- **Migration**: `node scripts/migrate.js`
- **測試連接**: `npm run test:supabase`
- **測試套件**: `npm test`
- **Git Hook**: 自動檢查敏感資訊

## 📝 License

MIT License - 詳見 [LICENSE](LICENSE)

## 👥 貢獻

歡迎提交 Issue 或 Pull Request！

## 🔗 相關連結

- [Supabase Dashboard](https://supabase.com/dashboard)
- [Vercel Dashboard](https://vercel.com/dashboard)
- [Solana Explorer (Devnet)](https://explorer.solana.com/?cluster=devnet)

---

**Built with ❤️ for RWA Hackathon 2025**

🌍 Making carbon offsetting transparent and accessible through blockchain technology.
