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
