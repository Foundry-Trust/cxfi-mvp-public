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
