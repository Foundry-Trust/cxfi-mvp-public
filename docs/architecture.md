# CxFi MVP - 系統架構設計

## 參賽策略

**目標賽道**: 國泰金控 - RWA 與金融應用區塊鏈解決方案
- **獎金**: 1st: 1500u, 2nd: 500u
- **為何選擇**:
  - ✅ 碳權 NFT 是典型的 RWA 應用
  - ✅ 無鏈的限制，可使用成熟的 Solana
  - ✅ 可選加入隱私元素拿 10% 加分

**技術棧**:
- 前端: Next.js + TypeScript + Tailwind + shadcn/ui
- 錢包: Phantom (Solana Wallet Adapter)
- 區塊鏈: Solana Devnet → Mainnet
- 資料庫: Supabase (PostgreSQL)
- Storage: Supabase Storage (或 Arweave/IPFS)
- NFT 標準: Metaplex Token Metadata

---

## 資料流架構

```
┌─────────────────┐
│  Google Sheet   │  ← 工讀生手動錄入 UN 碳權購買記錄
│ (Single Source  │
│   of Truth)     │
└────────┬────────┘
         │ 手動匯出 CSV / Apps Script 同步
         ↓
┌─────────────────┐
│   Supabase DB   │  ← 碳儲備池 + NFT 交易記錄
│  (PostgreSQL)   │
└────────┬────────┘
         │ API
         ↓
┌─────────────────┐
│  Next.js App    │  ← 管理端 + 用戶端介面
│  (cxfi.org)     │
└────────┬────────┘
         │ Mint NFT / Transfer
         ↓
┌─────────────────┐
│  Solana Chain   │  ← NFT 鑄造、轉移、燃燒
│   (Metaplex)    │
└────────┬────────┘
         │ Metadata URI
         ↓
┌─────────────────┐
│ Supabase Storage│  ← NFT 圖片 + metadata.json
│   (or IPFS)     │
└─────────────────┘
```

---

## 1. Google Sheet 資料結構

**表名**: `carbon_reserves_master`

| 欄位名稱 | 型別 | 說明 | 範例 |
|---------|------|------|------|
| `reserve_uuid` | UUID | 儲備批次唯一識別碼 | `550e8400-e29b-41d4-a716-446655440000` |
| `un_certificate_id` | Text | UN CDM 證書編號 | `CDM-0012345` |
| `project_name` | Text | 碳權專案名稱 | `Solar Farm Kenya 2024` |
| `project_type` | Text | 專案類型 | `Renewable Energy` |
| `vintage_year` | Number | 減碳年份 | `2024` |
| `total_tonnes` | Number | 購買總噸數 | `100.0` |
| `available_tonnes` | Number | 剩餘可鑄造噸數 | `85.5` |
| `price_per_tonne_usd` | Number | 單價（美金/噸） | `12.50` |
| `purchase_date` | Date | 購買日期 | `2025-10-20` |
| `certificate_url` | URL | UN 證書 PDF 連結 | `https://offset.climateneutralnow.org/cert/...` |
| `purchased_by` | Text | 採購人員 | `工讀生A` |
| `notes` | Text | 備註 | `已驗證，可鑄造` |

**同步策略**:
- **POC 階段**: 手動匯出 CSV → 上傳到 Supabase 管理後台
- **正式版**: Google Apps Script 定時同步（每小時）

---

## 2. Supabase PostgreSQL Schema

### 2.1 `carbon_reserves` - 碳儲備主表

```sql
CREATE TABLE carbon_reserves (
  reserve_uuid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  un_certificate_id TEXT UNIQUE NOT NULL,
  project_name TEXT NOT NULL,
  project_type TEXT,
  vintage_year INTEGER,
  total_tonnes DECIMAL(10, 2) NOT NULL,
  available_tonnes DECIMAL(10, 2) NOT NULL,
  price_per_tonne_usd DECIMAL(10, 2),
  purchase_date DATE NOT NULL,
  certificate_url TEXT,
  purchased_by TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_un_certificate ON carbon_reserves(un_certificate_id);
CREATE INDEX idx_available_tonnes ON carbon_reserves(available_tonnes) WHERE available_tonnes > 0;
```

### 2.2 `nft_mints` - NFT 鑄造記錄

```sql
CREATE TABLE nft_mints (
  id SERIAL PRIMARY KEY,
  mint_address TEXT UNIQUE NOT NULL,  -- Solana NFT Mint 地址
  reserve_uuid UUID REFERENCES carbon_reserves(reserve_uuid) ON DELETE RESTRICT,
  tonnes_offset DECIMAL(10, 2) NOT NULL,
  metadata_uri TEXT NOT NULL,  -- NFT metadata JSON 的 URL
  image_uri TEXT NOT NULL,     -- NFT 圖片 URL
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'burned')),
  minted_to_wallet TEXT,       -- 初始 mint 給誰（可為 null = treasury）
  minted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  burned_at TIMESTAMP WITH TIME ZONE,
  tx_signature TEXT NOT NULL   -- Solana 交易簽章
);

-- 索引
CREATE INDEX idx_mint_address ON nft_mints(mint_address);
CREATE INDEX idx_reserve_uuid ON nft_mints(reserve_uuid);
CREATE INDEX idx_status ON nft_mints(status);
```

### 2.3 `user_purchases` - 用戶購買記錄

```sql
CREATE TABLE user_purchases (
  id SERIAL PRIMARY KEY,
  user_wallet TEXT NOT NULL,   -- 用戶 Solana 錢包地址
  mint_address TEXT REFERENCES nft_mints(mint_address),
  reserve_uuid UUID REFERENCES carbon_reserves(reserve_uuid),
  tonnes_offset DECIMAL(10, 2) NOT NULL,
  price_sol DECIMAL(10, 4) NOT NULL,  -- 支付的 SOL 數量
  price_usd DECIMAL(10, 2),           -- 當時的美金價值（可選）
  payment_tx_signature TEXT NOT NULL, -- 用戶支付的交易簽章
  nft_transfer_tx_signature TEXT,     -- NFT 轉移的交易簽章
  purchased_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_user_wallet ON user_purchases(user_wallet);
CREATE INDEX idx_mint_address_purchase ON user_purchases(mint_address);
```

### 2.4 `offset_records` - 碳抵換記錄（燃燒 NFT）

```sql
CREATE TABLE offset_records (
  id SERIAL PRIMARY KEY,
  user_wallet TEXT NOT NULL,
  mint_address TEXT REFERENCES nft_mints(mint_address),
  reserve_uuid UUID REFERENCES carbon_reserves(reserve_uuid),
  tonnes_offset DECIMAL(10, 2) NOT NULL,
  burn_tx_signature TEXT NOT NULL,  -- Solana 燃燒交易簽章
  offset_reason TEXT,               -- 抵換原因（如「個人碳足跡抵換」）
  offset_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  certificate_issued BOOLEAN DEFAULT FALSE  -- 是否已頒發抵換證書
);

-- 索引
CREATE INDEX idx_user_wallet_offset ON offset_records(user_wallet);
CREATE INDEX idx_offset_at ON offset_records(offset_at);
```

### 2.5 Triggers - 自動更新 available_tonnes

```sql
-- 當 NFT 被鑄造時，減少 available_tonnes
CREATE OR REPLACE FUNCTION update_available_tonnes_on_mint()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE carbon_reserves
  SET available_tonnes = available_tonnes - NEW.tonnes_offset,
      updated_at = NOW()
  WHERE reserve_uuid = NEW.reserve_uuid;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_available_tonnes
AFTER INSERT ON nft_mints
FOR EACH ROW
EXECUTE FUNCTION update_available_tonnes_on_mint();
```

---

## 3. Solana 鏈上資料結構

### 3.1 Solana 運作原理說明

**重要**: Solana 不是在 block header 塞資料，而是使用 **Account 模型**：

```
每個 NFT 包含兩個 Account：
1. Mint Account      → 儲存 NFT 所有權資訊
2. Metadata Account  → 儲存 NFT 描述性資料（符合 Metaplex Token Metadata 標準）
```

**鏈上儲存的資料**（非常有限，因為貴）：
- Mint address（NFT 唯一識別碼）
- Owner（當前持有者錢包地址）
- Metadata URI（指向鏈下的 JSON 檔案）

**鏈下儲存的資料**（便宜）：
- JSON metadata（包含所有屬性）
- NFT 圖片

### 3.2 Metaplex Token Metadata 結構

**On-chain Metadata Account** (儲存在 Solana):
```json
{
  "name": "CXFI Carbon Offset #1234",
  "symbol": "CXFI",
  "uri": "https://<storage-url>/metadata/550e8400-e29b-41d4-a716-446655440000.json",
  "sellerFeeBasisPoints": 0,
  "creators": [
    {
      "address": "CxFi...Treasury_PublicKey",
      "verified": true,
      "share": 100
    }
  ]
}
```

**Off-chain JSON Metadata** (存在 Supabase Storage 或 IPFS):
```json
{
  "name": "CXFI Carbon Offset Certificate",
  "symbol": "CXFI",
  "description": "Certificate representing 1.5 tonnes of verified carbon offset from Solar Farm Kenya 2024",
  "image": "https://<storage-url>/images/550e8400-e29b-41d4-a716-446655440000.png",
  "external_url": "https://cxfi.org/verify/550e8400-e29b-41d4-a716-446655440000",
  "attributes": [
    {
      "trait_type": "Reserve UUID",
      "value": "550e8400-e29b-41d4-a716-446655440000"
    },
    {
      "trait_type": "UN Certificate ID",
      "value": "CDM-0012345"
    },
    {
      "trait_type": "Tonnes Offset",
      "value": "1.5"
    },
    {
      "trait_type": "Project Name",
      "value": "Solar Farm Kenya 2024"
    },
    {
      "trait_type": "Project Type",
      "value": "Renewable Energy"
    },
    {
      "trait_type": "Vintage Year",
      "value": "2024"
    },
    {
      "trait_type": "Mint Date",
      "value": "2025-10-26"
    },
    {
      "trait_type": "Status",
      "value": "Active"
    }
  ],
  "properties": {
    "category": "image",
    "files": [
      {
        "uri": "https://<storage-url>/images/550e8400-e29b-41d4-a716-446655440000.png",
        "type": "image/png"
      }
    ]
  }
}
```

---

## 4. Static Storage 設計

### 4.1 儲存方案比較

| 方案 | 成本 | 永久性 | 速度 | 適用於 POC？ |
|------|------|--------|------|-------------|
| **Supabase Storage** | $0.021/GB/月 | ❌ 需持續付費 | ⚡ 快 | ✅ 推薦 POC |
| **IPFS** | 免費（需自架節點）| ⚠️ 需 pinning 服務 | 🐢 慢 | ⚠️ 複雜 |
| **Arweave** | 一次性付費 | ✅ 永久儲存 | ⚡ 快 | ⚠️ 正式產品推薦 |
| **AWS S3** | $0.023/GB/月 | ❌ 需持續付費 | ⚡ 快 | ✅ 可行 |

**建議策略**:
- **POC/Hackathon**: Supabase Storage（簡單整合）
- **正式產品**: Arweave（符合 Web3 去中心化精神）

### 4.2 Supabase Storage 結構

```
Bucket: cxfi-nft-assets
├── metadata/
│   ├── 550e8400-e29b-41d4-a716-446655440000.json
│   ├── 661f9511-f3ac-52e5-b827-557766551111.json
│   └── ...
├── images/
│   ├── 550e8400-e29b-41d4-a716-446655440000.png
│   ├── 661f9511-f3ac-52e5-b827-557766551111.png
│   └── ...
└── certificates/  (可選，儲存 UN 證書 PDF)
    ├── CDM-0012345.pdf
    └── ...
```

**檔案命名規則**: 使用 `reserve_uuid` 作為檔名，確保可追溯

**公開訪問設置**:
```sql
-- Supabase Storage Policy: 允許公開讀取
CREATE POLICY "Public Access for NFT Assets"
ON storage.objects FOR SELECT
USING (bucket_id = 'cxfi-nft-assets');
```

### 4.3 NFT 圖片設計

**圖片內容** (自動生成):
```
┌─────────────────────────────────┐
│         CXFI Logo               │
│   Carbon Offset Certificate     │
│                                 │
│   🌍 1.5 Tonnes CO₂             │
│                                 │
│   Project: Solar Farm Kenya     │
│   Year: 2024                    │
│   Certificate: CDM-0012345      │
│                                 │
│   UUID: 550e8400-...            │
│                                 │
│   [QR Code → cxfi.org/verify]   │
└─────────────────────────────────┘
```

**生成方式**:
- 前端: Canvas API / SVG → PNG
- 後端: Node.js + `canvas` / `sharp` library
- 尺寸: 1000x1000px (NFT 標準)

---

## 5. 資料追溯流程

### 5.1 從 UN 證書到 NFT 的完整鏈路

```
UN Purchase (線下)
  ↓ 人工記錄
Google Sheet (證書號: CDM-0012345, UUID: 550e8400-...)
  ↓ 匯入
Supabase DB (carbon_reserves 表)
  ↓ 管理員點擊「鑄造 NFT」
生成圖片與 metadata.json (儲存到 Supabase Storage)
  ↓
Solana Mint NFT (Metadata URI 指向 JSON)
  ↓
nft_mints 表記錄 (mint_address + reserve_uuid)
  ↓ 用戶購買
user_purchases 表記錄 (wallet + mint_address)
  ↓ 用戶燃燒抵換
offset_records 表記錄 (wallet + burn_tx)
```

### 5.2 驗證頁面查詢流程

用戶輸入 `reserve_uuid` 或 `mint_address` 在 `cxfi.org/verify` 頁面：

1. **查詢 Supabase**:
   ```sql
   SELECT cr.*, nm.mint_address, nm.status, nm.minted_at, nm.burned_at
   FROM carbon_reserves cr
   LEFT JOIN nft_mints nm ON cr.reserve_uuid = nm.reserve_uuid
   WHERE cr.reserve_uuid = $1 OR nm.mint_address = $2;
   ```

2. **查詢 Solana**:
   ```javascript
   const mintAccount = await metaplex.nfts().findByMint({ mintAddress });
   // 驗證 NFT 是否還存在（未被燃燒）
   ```

3. **顯示資訊**:
   - ✅ UN 證書編號 + PDF 連結
   - ✅ 碳權專案名稱 + 年份
   - ✅ NFT 狀態（active / burned）
   - ✅ 當前持有者（從 Solana 查詢）
   - ✅ 交易歷史（Supabase 查詢）

---

## 6. 安全性與合規設計

### 6.1 防止重複鑄造

**DB 層約束**:
```sql
-- un_certificate_id 必須唯一
ALTER TABLE carbon_reserves ADD CONSTRAINT unique_un_cert UNIQUE (un_certificate_id);

-- 檢查 available_tonnes 不能為負數
ALTER TABLE carbon_reserves ADD CONSTRAINT check_available_tonnes
  CHECK (available_tonnes >= 0 AND available_tonnes <= total_tonnes);
```

**應用層檢查**:
```typescript
// 鑄造前檢查
const reserve = await supabase
  .from('carbon_reserves')
  .select('available_tonnes')
  .eq('reserve_uuid', uuid)
  .single();

if (reserve.available_tonnes < requestedTonnes) {
  throw new Error('Insufficient carbon credits available');
}
```

### 6.2 鏈上驗證

所有 NFT 的 `creators` 欄位必須包含 CXFI treasury 地址：

```typescript
const CXFI_TREASURY = 'CxFi...PublicKey';

// 驗證 NFT 真偽
const isLegitimate = nft.creators.some(
  c => c.address === CXFI_TREASURY && c.verified === true
);
```

### 6.3 交易監控

```sql
CREATE TABLE transaction_logs (
  id SERIAL PRIMARY KEY,
  tx_type TEXT NOT NULL CHECK (tx_type IN ('mint', 'transfer', 'burn')),
  tx_signature TEXT UNIQUE NOT NULL,
  from_wallet TEXT,
  to_wallet TEXT,
  mint_address TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'failed')),
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## 7. POC 簡化版本（一天完成）

為了在 Hackathon 時限內完成，以下功能可簡化：

### ✅ 必須完成
- [x] Supabase schema 建立
- [x] 手動 CSV 匯入碳儲備
- [x] Mint NFT（含 metadata + 圖片生成）
- [x] 用戶購買流程（SOL 支付 → NFT 轉移）
- [x] 驗證頁面（輸入 UUID 查詢）
- [x] 基本前端 UI

### ⚠️ 可簡化
- [ ] Google Sheet 自動同步 → 改為手動匯入
- [ ] 複雜的隱私功能 → 簡化為「不顯示購買者地址」
- [ ] NFT 圖片自動生成 → 可用固定模板
- [ ] 完整的交易監控 → 簡化為基本記錄

### ❌ 暫不實作
- [ ] KYC 身份驗證
- [ ] 法幣支付整合
- [ ] 多語言支援
- [ ] 手機 App

---

## 8. 成本估算

### POC 階段（Solana Devnet）
- Solana 測試網: **免費**
- Supabase Free Tier: 500MB DB + 1GB Storage **免費**
- Vercel Hobby: **免費**
- **總成本: $0**

### 正式產品（估算 100 個 NFT）
- Solana 主網 mint: 100 × $0.02 = **$2**
- Supabase Pro: **$25/月**
- Vercel Pro: **$20/月**
- Arweave 儲存 (100MB): **$0.50** (一次性)
- **總成本: ~$50/月 + $2.50 初始**

---

## 附錄: 關鍵 API Endpoints

```typescript
// 管理端
POST /api/admin/import-reserves    // 匯入 CSV
POST /api/admin/mint-nft           // 鑄造 NFT
GET  /api/admin/reserves           // 查詢儲備池

// 用戶端
GET  /api/nfts/available           // 可購買的 NFT
POST /api/purchase                 // 購買 NFT
POST /api/offset                   // 燃燒抵換

// 驗證
GET  /api/verify/:uuid             // 驗證碳權真偽
GET  /api/verify/mint/:address     // 驗證 NFT
```
