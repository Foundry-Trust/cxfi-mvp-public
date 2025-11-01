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
