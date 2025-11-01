-- Migration: 001_create_base_tables.sql
-- Description: 建立核心資料表
-- Created: 2025-10-26

-- ============================================
-- 碳儲備主表
-- ============================================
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

COMMENT ON TABLE carbon_reserves IS '碳儲備主表：CXFI 購買的 UN 碳權';
COMMENT ON COLUMN carbon_reserves.reserve_uuid IS '儲備批次唯一識別碼（會寫入 NFT metadata）';
COMMENT ON COLUMN carbon_reserves.un_certificate_id IS 'UN CDM 證書編號';

-- ============================================
-- 用戶擴充表
-- ============================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  wallet_address TEXT UNIQUE,
  wallet_type TEXT CHECK (wallet_type IN ('custodial', 'self-custody')),
  total_spent_sol DECIMAL(10, 4) DEFAULT 0,
  total_tonnes_offset DECIMAL(10, 2) DEFAULT 0,
  nfts_owned INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

COMMENT ON TABLE users IS '用戶擴充資料表（auth.users 的補充）';
COMMENT ON COLUMN users.wallet_type IS 'custodial=系統託管, self-custody=用戶自己的錢包';

-- ============================================
-- 錢包私鑰加密儲存表
-- ============================================
CREATE TABLE IF NOT EXISTS public.wallet_keypairs (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  encrypted_keypair TEXT NOT NULL,
  encryption_salt TEXT NOT NULL,
  wallet_address TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

COMMENT ON TABLE wallet_keypairs IS '加密的 Solana keypair（僅 custodial wallet）';

-- ============================================
-- NFT 鑄造記錄
-- ============================================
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

COMMENT ON TABLE nft_mints IS 'NFT 鑄造記錄';

-- ============================================
-- 用戶購買記錄
-- ============================================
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

COMMENT ON TABLE user_purchases IS '用戶購買 NFT 的記錄';

-- ============================================
-- 碳抵換記錄
-- ============================================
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

COMMENT ON TABLE offset_records IS '碳抵換記錄（NFT 被燃燒）';

-- ============================================
-- 交易日誌
-- ============================================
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

COMMENT ON TABLE transaction_logs IS '交易日誌（監控用）';
-- Migration: 002_create_indexes.sql
-- Description: 建立資料表索引以提升查詢效能
-- Created: 2025-10-26

-- carbon_reserves 索引
CREATE INDEX IF NOT EXISTS idx_carbon_reserves_un_cert
  ON carbon_reserves(un_certificate_id);

CREATE INDEX IF NOT EXISTS idx_carbon_reserves_available
  ON carbon_reserves(available_tonnes) WHERE available_tonnes > 0;

-- users 索引
CREATE INDEX IF NOT EXISTS idx_users_wallet
  ON users(wallet_address);

CREATE INDEX IF NOT EXISTS idx_users_email
  ON users(email);

-- wallet_keypairs 索引
CREATE INDEX IF NOT EXISTS idx_wallet_keypairs_user
  ON wallet_keypairs(user_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_wallet_keypairs_address
  ON wallet_keypairs(wallet_address);

-- nft_mints 索引
CREATE INDEX IF NOT EXISTS idx_nft_mints_address
  ON nft_mints(mint_address);

CREATE INDEX IF NOT EXISTS idx_nft_mints_reserve
  ON nft_mints(reserve_uuid);

CREATE INDEX IF NOT EXISTS idx_nft_mints_status
  ON nft_mints(status);

CREATE INDEX IF NOT EXISTS idx_nft_mints_wallet
  ON nft_mints(minted_to_wallet);

-- user_purchases 索引
CREATE INDEX IF NOT EXISTS idx_user_purchases_wallet
  ON user_purchases(user_wallet);

CREATE INDEX IF NOT EXISTS idx_user_purchases_mint
  ON user_purchases(mint_address);

-- offset_records 索引
CREATE INDEX IF NOT EXISTS idx_offset_records_wallet
  ON offset_records(user_wallet);

CREATE INDEX IF NOT EXISTS idx_offset_records_date
  ON offset_records(offset_at);

-- transaction_logs 索引
CREATE INDEX IF NOT EXISTS idx_tx_logs_signature
  ON transaction_logs(tx_signature);

CREATE INDEX IF NOT EXISTS idx_tx_logs_type
  ON transaction_logs(tx_type);

CREATE INDEX IF NOT EXISTS idx_tx_logs_status
  ON transaction_logs(status);
-- Migration: 003_create_triggers.sql
-- Description: 建立資料庫觸發器（自動化業務邏輯）
-- Created: 2025-10-26

-- ============================================
-- 自動更新 updated_at 欄位
-- ============================================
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
-- Google 登入時自動建立 user 記錄
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, display_name, avatar_url, wallet_type)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      NEW.raw_user_meta_data->>'name',
      NEW.email
    ),
    NEW.raw_user_meta_data->>'avatar_url',
    'custodial'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- 鑄造 NFT 時自動減少 available_tonnes
-- ============================================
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
-- Migration: 004_setup_rls.sql
-- Description: 設定 Row Level Security（資料安全性）
-- Created: 2025-10-26

-- ============================================
-- 啟用 RLS
-- ============================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_keypairs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE offset_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE carbon_reserves ENABLE ROW LEVEL SECURITY;
ALTER TABLE nft_mints ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Users 表：用戶只能讀寫自己的資料
-- ============================================
DROP POLICY IF EXISTS "Users can view own profile" ON users;
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON users;
CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id);

-- ============================================
-- Wallet Keypairs：用戶只能讀自己的私鑰
-- ============================================
DROP POLICY IF EXISTS "Users can view own keypair" ON wallet_keypairs;
CREATE POLICY "Users can view own keypair"
  ON wallet_keypairs FOR SELECT
  USING (auth.uid() = user_id);

-- ============================================
-- User Purchases：用戶可查看自己的購買記錄
-- ============================================
DROP POLICY IF EXISTS "Users can view own purchases" ON user_purchases;
CREATE POLICY "Users can view own purchases"
  ON user_purchases FOR SELECT
  USING (
    user_wallet IN (
      SELECT wallet_address FROM users WHERE id = auth.uid()
    )
  );

-- ============================================
-- Offset Records：用戶可查看自己的抵換記錄
-- ============================================
DROP POLICY IF EXISTS "Users can view own offsets" ON offset_records;
CREATE POLICY "Users can view own offsets"
  ON offset_records FOR SELECT
  USING (
    user_wallet IN (
      SELECT wallet_address FROM users WHERE id = auth.uid()
    )
  );

-- ============================================
-- 公開查詢：碳儲備、NFT（所有人可讀）
-- ============================================
DROP POLICY IF EXISTS "Carbon reserves are viewable by everyone" ON carbon_reserves;
CREATE POLICY "Carbon reserves are viewable by everyone"
  ON carbon_reserves FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "NFT mints are viewable by everyone" ON nft_mints;
CREATE POLICY "NFT mints are viewable by everyone"
  ON nft_mints FOR SELECT
  USING (true);
-- Migration: 005_setup_storage.sql
-- Description: 設定 Supabase Storage（儲存 NFT 圖片和 metadata）
-- Created: 2025-10-26

-- ============================================
-- 建立 NFT 資產 bucket
-- ============================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('cxfi-nft-assets', 'cxfi-nft-assets', true)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- Storage Policy: 公開讀取
-- ============================================
DROP POLICY IF EXISTS "Public Access for NFT Assets" ON storage.objects;
CREATE POLICY "Public Access for NFT Assets"
ON storage.objects FOR SELECT
USING (bucket_id = 'cxfi-nft-assets');

-- ============================================
-- Storage Policy: 已認證用戶可上傳
-- ============================================
DROP POLICY IF EXISTS "Authenticated Upload" ON storage.objects;
CREATE POLICY "Authenticated Upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'cxfi-nft-assets' AND
  auth.role() = 'authenticated'
);

-- ============================================
-- Storage Policy: 已認證用戶可更新自己的檔案
-- ============================================
DROP POLICY IF EXISTS "Authenticated Update" ON storage.objects;
CREATE POLICY "Authenticated Update"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'cxfi-nft-assets' AND
  auth.role() = 'authenticated'
);
-- Migration: 006_seed_test_data.sql
-- Description: 插入測試資料（POC 階段使用）
-- Created: 2025-10-26

-- ============================================
-- 測試碳儲備資料
-- ============================================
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
) VALUES
(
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
  'POC 測試資料 - 太陽能專案'
),
(
  'CDM-TEST-002',
  'Wind Power Brazil 2023 (Test Data)',
  'Renewable Energy',
  2023,
  50.00,
  50.00,
  10.00,
  CURRENT_DATE - INTERVAL '30 days',
  'https://offset.climateneutralnow.org/test2',
  'Admin',
  'POC 測試資料 - 風力發電'
),
(
  'CDM-TEST-003',
  'Reforestation Indonesia 2024 (Test Data)',
  'Forestry',
  2024,
  200.00,
  200.00,
  8.50,
  CURRENT_DATE - INTERVAL '15 days',
  'https://offset.climateneutralnow.org/test3',
  'Admin',
  'POC 測試資料 - 造林專案'
)
ON CONFLICT (un_certificate_id) DO NOTHING;
