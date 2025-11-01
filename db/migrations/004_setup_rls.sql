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
