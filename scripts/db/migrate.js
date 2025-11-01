#!/usr/bin/env node
/**
 * 執行 Database Migrations
 */

import pg from 'pg';
import * as dotenv from 'dotenv';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

const { Client } = pg;

async function runMigrations() {
  // Supabase 需要 database connection string
  // 格式: postgresql://postgres.[project-ref]:[password]@...
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    console.error('❌ 缺少 DATABASE_URL');
    console.log('\n請前往 Supabase Dashboard → Settings → Database');
    console.log('複製 "Connection string" (URI format)');
    console.log('並加入到 .env.local:\n');
    console.log('DATABASE_URL=postgresql://postgres.xxx:password@...\n');
    process.exit(1);
  }

  const client = new Client({ connectionString });

  try {
    console.log('🔌 連接 Supabase PostgreSQL...');
    await client.connect();
    console.log('✅ 連接成功！\n');

    // 讀取合併的 SQL
    const sqlPath = path.join(__dirname, '..', 'db', 'migrations-all.sql');
    const sql = await fs.readFile(sqlPath, 'utf-8');

    console.log('📝 執行 migrations...');
    await client.query(sql);
    console.log('✅ Migrations 執行完成！\n');

    // 驗證表格
    const { rows } = await client.query(`
      SELECT tablename
      FROM pg_tables
      WHERE schemaname = 'public'
      ORDER BY tablename
    `);

    console.log('📊 已建立的表格:');
    rows.forEach((row, i) => {
      console.log(`   ${i + 1}. ${row.tablename}`);
    });

  } catch (error) {
    console.error('❌ 錯誤:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

runMigrations();
