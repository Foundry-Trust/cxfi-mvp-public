#!/usr/bin/env node
/**
 * Supabase Connection Test
 * 測試 Supabase 連接並驗證資料庫表格
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

// 載入 .env.local
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

console.log('🔍 測試 Supabase 連接...\n');
console.log(`📍 URL: ${supabaseUrl}`);
console.log(`🔑 Key: ${supabaseKey?.substring(0, 20)}...\n`);

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ 錯誤: 缺少 SUPABASE_URL 或 SUPABASE_ANON_KEY');
  console.error('請確認 .env.local 檔案已正確設定');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  try {
    console.log('1️⃣ 測試基本連接...');

    // 測試查詢 carbon_reserves 表
    const { data, error, count } = await supabase
      .from('carbon_reserves')
      .select('*', { count: 'exact', head: false });

    if (error) {
      console.error('❌ 連接失敗:', error.message);

      // 如果是表格不存在的錯誤，提示執行 schema
      if (error.message.includes('relation') && error.message.includes('does not exist')) {
        console.log('\n💡 提示: 資料表尚未建立');
        console.log('   請在 Supabase Dashboard → SQL Editor 執行:');
        console.log('   /Users/ydwu/Projects/cxfi-mvp/supabase/schema.sql\n');
      }

      return false;
    }

    console.log('✅ 連接成功！');
    console.log(`📊 carbon_reserves 表: ${count} 筆資料`);

    if (data && data.length > 0) {
      console.log('\n📋 測試資料:');
      data.forEach((record, index) => {
        console.log(`   ${index + 1}. ${record.project_name} (${record.total_tonnes} tonnes)`);
      });
    }

    console.log('\n2️⃣ 測試其他表格...');

    const tables = ['users', 'nft_mints', 'wallet_keypairs', 'user_purchases', 'offset_records'];

    for (const table of tables) {
      const { count: tableCount, error: tableError } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true });

      if (tableError) {
        console.log(`   ⚠️  ${table}: 不存在或無權限`);
      } else {
        console.log(`   ✅ ${table}: ${tableCount || 0} 筆資料`);
      }
    }

    console.log('\n3️⃣ 測試 Storage...');

    const { data: buckets, error: bucketsError } = await supabase
      .storage
      .listBuckets();

    if (bucketsError) {
      console.log(`   ⚠️  無法列出 buckets: ${bucketsError.message}`);
    } else {
      console.log(`   ✅ Storage buckets: ${buckets.length} 個`);
      buckets.forEach(bucket => {
        console.log(`      - ${bucket.name} (${bucket.public ? 'public' : 'private'})`);
      });
    }

    console.log('\n✨ 所有測試完成！\n');
    return true;

  } catch (err) {
    console.error('❌ 未預期的錯誤:', err);
    return false;
  }
}

// 執行測試
testConnection()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
  });
