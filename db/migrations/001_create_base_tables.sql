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
