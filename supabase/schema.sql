-- ============================================
-- CxFi MVP - Supabase Database Schema
-- ============================================
-- 執行順序：在 Supabase Dashboard → SQL Editor 複製貼上執行

-- ============================================
-- 1. 建立 Tables
-- ============================================

-- 1.1 碳儲備主表
CREATE TABLE IF NOT EXISTS public.carbon_reserves (
  reserve_uuid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  un_certificate_id TEXT UNIQUE NOT NULL,
  project_name TEXT NOT NULL,
  project_type TEXT,
  vintage_year INTEGER,
  total_tonnes DECIMAL(10, 2) NOT NULL CHECK (total_tonnes > 0),
  available_tonnes DECIMAL(10, 2) NOT NULL CHECK (available_tonnes >= 0),
  price_per_tonne_usd DECIMAL(10, 2),
  purchase_date DATE NOT NULL,
  certificate_url TEXT,
  purchased_by TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT check_available_tonnes CHECK (available_tonnes <= total_tonnes)
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_carbon_reserves_un_cert
  ON carbon_reserves(un_certificate_id);
CREATE INDEX IF NOT EXISTS idx_carbon_reserves_available
  ON carbon_reserves(available_tonnes) WHERE available_tonnes > 0;

COMMENT ON TABLE carbon_reserves IS '碳儲備主表：CXFI 購買的 UN 碳權';
COMMENT ON COLUMN carbon_reserves.reserve_uuid IS '儲備批次唯一識別碼（會寫入 NFT metadata）';
COMMENT ON COLUMN carbon_reserves.un_certificate_id IS 'UN CDM 證書編號';
COMMENT ON COLUMN carbon_reserves.available_tonnes IS '剩餘可鑄造的噸數';

-- ============================================

-- 1.2 用戶擴充表（連接 auth.users）
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,

  -- Wallet 資訊
  wallet_address TEXT UNIQUE,
  wallet_type TEXT CHECK (wallet_type IN ('custodial', 'self-custody')),

  -- 統計資訊
  total_spent_sol DECIMAL(10, 4) DEFAULT 0,
  total_tonnes_offset DECIMAL(10, 2) DEFAULT 0,
  nfts_owned INTEGER DEFAULT 0,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_wallet ON users(wallet_address);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

COMMENT ON TABLE users IS '用戶擴充資料表（auth.users 的補充）';
COMMENT ON COLUMN users.wallet_type IS 'custodial=系統託管, self-custody=用戶自己的錢包';

-- ============================================

-- 1.3 錢包私鑰加密儲存表（僅 custodial 模式）
CREATE TABLE IF NOT EXISTS public.wallet_keypairs (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  encrypted_keypair TEXT NOT NULL,
  encryption_salt TEXT NOT NULL,
  wallet_address TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wallet_keypairs_user ON wallet_keypairs(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_wallet_keypairs_address ON wallet_keypairs(wallet_address);

COMMENT ON TABLE wallet_keypairs IS '加密的 Solana keypair（僅 custodial wallet）';
COMMENT ON COLUMN wallet_keypairs.encrypted_keypair IS 'AES-256 加密的私鑰';

-- ============================================

-- 1.4 NFT 鑄造記錄
CREATE TABLE IF NOT EXISTS public.nft_mints (
  id SERIAL PRIMARY KEY,
  mint_address TEXT UNIQUE NOT NULL,
  reserve_uuid UUID REFERENCES carbon_reserves(reserve_uuid) ON DELETE RESTRICT,
  tonnes_offset DECIMAL(10, 2) NOT NULL CHECK (tonnes_offset > 0),
  metadata_uri TEXT NOT NULL,
  image_uri TEXT NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'burned')),
  minted_to_wallet TEXT,
  minted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  burned_at TIMESTAMP WITH TIME ZONE,
  tx_signature TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_nft_mints_address ON nft_mints(mint_address);
CREATE INDEX IF NOT EXISTS idx_nft_mints_reserve ON nft_mints(reserve_uuid);
CREATE INDEX IF NOT EXISTS idx_nft_mints_status ON nft_mints(status);
CREATE INDEX IF NOT EXISTS idx_nft_mints_wallet ON nft_mints(minted_to_wallet);

COMMENT ON TABLE nft_mints IS 'NFT 鑄造記錄（每個 NFT 一筆）';
COMMENT ON COLUMN nft_mints.mint_address IS 'Solana NFT Mint 地址';
COMMENT ON COLUMN nft_mints.tx_signature IS 'Solana 鑄造交易的簽章';

-- ============================================

-- 1.5 用戶購買記錄
CREATE TABLE IF NOT EXISTS public.user_purchases (
  id SERIAL PRIMARY KEY,
  user_wallet TEXT NOT NULL,
  mint_address TEXT REFERENCES nft_mints(mint_address),
  reserve_uuid UUID REFERENCES carbon_reserves(reserve_uuid),
  tonnes_offset DECIMAL(10, 2) NOT NULL,
  price_sol DECIMAL(10, 4) NOT NULL,
  price_usd DECIMAL(10, 2),
  payment_tx_signature TEXT NOT NULL,
  nft_transfer_tx_signature TEXT,
  purchased_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_purchases_wallet ON user_purchases(user_wallet);
CREATE INDEX IF NOT EXISTS idx_user_purchases_mint ON user_purchases(mint_address);

COMMENT ON TABLE user_purchases IS '用戶購買 NFT 的記錄';

-- ============================================

-- 1.6 碳抵換記錄（燃燒 NFT）
CREATE TABLE IF NOT EXISTS public.offset_records (
  id SERIAL PRIMARY KEY,
  user_wallet TEXT NOT NULL,
  mint_address TEXT REFERENCES nft_mints(mint_address),
  reserve_uuid UUID REFERENCES carbon_reserves(reserve_uuid),
  tonnes_offset DECIMAL(10, 2) NOT NULL,
  burn_tx_signature TEXT NOT NULL,
  offset_reason TEXT,
  offset_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  certificate_issued BOOLEAN DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_offset_records_wallet ON offset_records(user_wallet);
CREATE INDEX IF NOT EXISTS idx_offset_records_date ON offset_records(offset_at);

COMMENT ON TABLE offset_records IS '碳抵換記錄（NFT 被燃燒）';

-- ============================================

-- 1.7 交易日誌（監控用）
CREATE TABLE IF NOT EXISTS public.transaction_logs (
  id SERIAL PRIMARY KEY,
  tx_type TEXT NOT NULL CHECK (tx_type IN ('mint', 'transfer', 'burn', 'payment')),
  tx_signature TEXT UNIQUE NOT NULL,
  from_wallet TEXT,
  to_wallet TEXT,
  mint_address TEXT,
  amount_sol DECIMAL(10, 4),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'failed')),
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  confirmed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_tx_logs_signature ON transaction_logs(tx_signature);
CREATE INDEX IF NOT EXISTS idx_tx_logs_type ON transaction_logs(tx_type);
CREATE INDEX IF NOT EXISTS idx_tx_logs_status ON transaction_logs(status);

-- ============================================
-- 2. Database Triggers
-- ============================================

-- 2.1 自動更新 updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_carbon_reserves_updated_at
  BEFORE UPDATE ON carbon_reserves
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================

-- 2.2 Google 登入時自動建立 user 記錄
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, display_name, avatar_url, wallet_type)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', NEW.email),
    NEW.raw_user_meta_data->>'avatar_url',
    'custodial'  -- 預設為託管錢包
  )
  ON CONFLICT (id) DO NOTHING;  -- 避免重複插入

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 綁定到 auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================

-- 2.3 鑄造 NFT 時自動減少 available_tonnes
CREATE OR REPLACE FUNCTION update_available_tonnes_on_mint()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE carbon_reserves
  SET available_tonnes = available_tonnes - NEW.tonnes_offset,
      updated_at = NOW()
  WHERE reserve_uuid = NEW.reserve_uuid;

  -- 檢查是否超額
  IF (SELECT available_tonnes FROM carbon_reserves WHERE reserve_uuid = NEW.reserve_uuid) < 0 THEN
    RAISE EXCEPTION 'Insufficient carbon credits available in reserve %', NEW.reserve_uuid;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_available_tonnes ON nft_mints;
CREATE TRIGGER trigger_update_available_tonnes
  AFTER INSERT ON nft_mints
  FOR EACH ROW EXECUTE FUNCTION update_available_tonnes_on_mint();

-- ============================================
-- 3. Row Level Security (RLS)
-- ============================================

-- 3.1 啟用 RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_keypairs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE offset_records ENABLE ROW LEVEL SECURITY;

-- 3.2 Users 表：用戶只能讀寫自己的資料
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id);

-- 3.3 Wallet Keypairs：用戶只能讀自己的私鑰
CREATE POLICY "Users can view own keypair"
  ON wallet_keypairs FOR SELECT
  USING (auth.uid() = user_id);

-- 3.4 User Purchases：用戶可查看自己的購買記錄
CREATE POLICY "Users can view own purchases"
  ON user_purchases FOR SELECT
  USING (
    user_wallet IN (
      SELECT wallet_address FROM users WHERE id = auth.uid()
    )
  );

-- 3.5 Offset Records：用戶可查看自己的抵換記錄
CREATE POLICY "Users can view own offsets"
  ON offset_records FOR SELECT
  USING (
    user_wallet IN (
      SELECT wallet_address FROM users WHERE id = auth.uid()
    )
  );

-- 3.6 公開查詢：碳儲備、NFT（所有人可讀）
ALTER TABLE carbon_reserves ENABLE ROW LEVEL SECURITY;
ALTER TABLE nft_mints ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Carbon reserves are viewable by everyone"
  ON carbon_reserves FOR SELECT
  USING (true);

CREATE POLICY "NFT mints are viewable by everyone"
  ON nft_mints FOR SELECT
  USING (true);

-- ============================================
-- 4. Storage Bucket 設定
-- ============================================

-- 建立 NFT 資產 bucket（如果不存在）
INSERT INTO storage.buckets (id, name, public)
VALUES ('cxfi-nft-assets', 'cxfi-nft-assets', true)
ON CONFLICT (id) DO NOTHING;

-- Storage Policy: 公開讀取
CREATE POLICY "Public Access for NFT Assets"
ON storage.objects FOR SELECT
USING (bucket_id = 'cxfi-nft-assets');

-- Storage Policy: 已認證用戶可上傳（管理員）
CREATE POLICY "Authenticated Upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'cxfi-nft-assets' AND
  auth.role() = 'authenticated'
);

-- ============================================
-- 5. 示範資料（測試用）
-- ============================================

-- 插入一筆測試碳儲備
INSERT INTO carbon_reserves (
  un_certificate_id,
  project_name,
  project_type,
  vintage_year,
  total_tonnes,
  available_tonnes,
  price_per_tonne_usd,
  purchase_date,
  certificate_url,
  purchased_by,
  notes
) VALUES (
  'CDM-TEST-001',
  'Solar Farm Kenya 2024 (Test Data)',
  'Renewable Energy',
  2024,
  100.00,
  100.00,
  12.50,
  CURRENT_DATE,
  'https://offset.climateneutralnow.org/test',
  'Admin',
  'POC 測試資料'
) ON CONFLICT (un_certificate_id) DO NOTHING;

-- ============================================
-- 6. 驗證安裝
-- ============================================

-- 查詢所有表格
SELECT
  schemaname,
  tablename,
  tableowner
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- 查詢測試資料
SELECT * FROM carbon_reserves WHERE un_certificate_id = 'CDM-TEST-001';

-- ============================================
-- 完成！
-- ============================================
-- ✅ Database schema 已建立
-- ✅ Triggers 已設定（自動更新 available_tonnes）
-- ✅ RLS 已啟用（安全性）
-- ✅ Storage bucket 已建立
-- ✅ 測試資料已插入

-- 下一步：
-- 1. 在 Supabase Dashboard → Authentication → Providers 啟用 Google OAuth
-- 2. 建立 .env.local 並填入 Supabase credentials
-- 3. 初始化 Next.js 專案
