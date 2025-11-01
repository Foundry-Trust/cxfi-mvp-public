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
