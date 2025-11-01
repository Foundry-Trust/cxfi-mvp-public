/**
 * Infrastructure Tests
 * 測試基礎設施是否正確設定
 */

import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';
import { createClient } from '@supabase/supabase-js';
import pg from 'pg';
import * as dotenv from 'dotenv';

const { Client } = pg;

// 載入環境變數
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const databaseUrl = process.env.DATABASE_URL;

// 檢查是否有必要的環境變數，如果沒有就跳過所有測試
const hasRequiredEnv = supabaseUrl && supabaseKey && databaseUrl;
const describeOrSkip = hasRequiredEnv ? describe : describe.skip;

describeOrSkip('Infrastructure Tests', () => {
  let supabase;
  let pgClient;

  beforeAll(async () => {
    // 初始化 Supabase 客戶端
    supabase = createClient(supabaseUrl, supabaseKey);

    // 初始化 PostgreSQL 客戶端
    pgClient = new Client({ connectionString: databaseUrl });
    await pgClient.connect();
  });

  afterAll(async () => {
    await pgClient.end();
  });

  describe('環境變數', () => {
    test('SUPABASE_URL 應該存在', () => {
      expect(supabaseUrl).toBeDefined();
      expect(supabaseUrl).toMatch(/^https:\/\/.+\.supabase\.co$/);
    });

    test('SUPABASE_ANON_KEY 應該存在', () => {
      expect(supabaseKey).toBeDefined();
      expect(supabaseKey).toMatch(/^eyJ/); // JWT 格式
    });

    test('DATABASE_URL 應該存在', () => {
      expect(databaseUrl).toBeDefined();
      expect(databaseUrl).toMatch(/^postgresql:\/\//);
    });
  });

  describe('Supabase 連接', () => {
    test('應該能連接到 Supabase', async () => {
      const { data, error } = await supabase
        .from('carbon_reserves')
        .select('count', { count: 'exact', head: true });

      expect(error).toBeNull();
      expect(data).toBeDefined();
    });
  });

  describe('Database Schema', () => {
    const expectedTables = [
      'carbon_reserves',
      'users',
      'wallet_keypairs',
      'nft_mints',
      'user_purchases',
      'offset_records',
      'transaction_logs',
    ];

    test('所有必要的資料表應該存在', async () => {
      const { rows } = await pgClient.query(`
        SELECT tablename
        FROM pg_tables
        WHERE schemaname = 'public'
        ORDER BY tablename
      `);

      const tableNames = rows.map(r => r.tablename);

      expectedTables.forEach(tableName => {
        expect(tableNames).toContain(tableName);
      });
    });

    test('carbon_reserves 表應該有正確的欄位', async () => {
      const { rows } = await pgClient.query(`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_name = 'carbon_reserves'
        ORDER BY ordinal_position
      `);

      const columns = rows.map(r => r.column_name);

      expect(columns).toContain('reserve_uuid');
      expect(columns).toContain('un_certificate_id');
      expect(columns).toContain('project_name');
      expect(columns).toContain('total_tonnes');
      expect(columns).toContain('available_tonnes');
    });

    test('users 表應該有正確的外鍵到 auth.users', async () => {
      // 檢查 users 表的 id 欄位參照 auth.users
      const { rows } = await pgClient.query(`
        SELECT
          conname AS constraint_name,
          conrelid::regclass AS table_name,
          confrelid::regclass AS foreign_table_name,
          a.attname AS column_name
        FROM pg_constraint c
        JOIN pg_attribute a ON a.attnum = ANY(c.conkey) AND a.attrelid = c.conrelid
        WHERE c.contype = 'f'
          AND conrelid = 'public.users'::regclass
      `);

      expect(rows.length).toBeGreaterThan(0);
      const authUsersFk = rows.find(r => r.column_name === 'id');
      expect(authUsersFk).toBeDefined();
      expect(authUsersFk.foreign_table_name).toContain('users'); // auth.users
    });
  });

  describe('測試資料', () => {
    test('carbon_reserves 應該有測試資料', async () => {
      const { data, error, count } = await supabase
        .from('carbon_reserves')
        .select('*', { count: 'exact' });

      expect(error).toBeNull();
      expect(count).toBeGreaterThan(0);
      expect(data.length).toBeGreaterThan(0);
    });

    test('測試資料應該包含 CDM-TEST-001', async () => {
      const { data, error } = await supabase
        .from('carbon_reserves')
        .select('*')
        .eq('un_certificate_id', 'CDM-TEST-001')
        .single();

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(data.project_name).toContain('Solar Farm Kenya');
      expect(parseFloat(data.total_tonnes)).toBe(100.0);
    });
  });

  describe('Database Triggers', () => {
    test('update_updated_at_column 函數應該存在', async () => {
      const { rows } = await pgClient.query(`
        SELECT proname
        FROM pg_proc
        WHERE proname = 'update_updated_at_column'
      `);

      // 函數存在即可（可能有多個版本或重載）
      expect(rows.length).toBeGreaterThanOrEqual(1);
    });

    test('handle_new_user 函數應該存在', async () => {
      const { rows } = await pgClient.query(`
        SELECT proname
        FROM pg_proc
        WHERE proname = 'handle_new_user'
      `);

      expect(rows.length).toBe(1);
    });

    test('update_available_tonnes_on_mint 函數應該存在', async () => {
      const { rows } = await pgClient.query(`
        SELECT proname
        FROM pg_proc
        WHERE proname = 'update_available_tonnes_on_mint'
      `);

      expect(rows.length).toBe(1);
    });
  });

  describe('Row Level Security (RLS)', () => {
    test('users 表應該啟用 RLS', async () => {
      const { rows } = await pgClient.query(`
        SELECT relname, relrowsecurity
        FROM pg_class
        WHERE relname = 'users'
      `);

      expect(rows[0].relrowsecurity).toBe(true);
    });

    test('wallet_keypairs 表應該啟用 RLS', async () => {
      const { rows } = await pgClient.query(`
        SELECT relname, relrowsecurity
        FROM pg_class
        WHERE relname = 'wallet_keypairs'
      `);

      expect(rows[0].relrowsecurity).toBe(true);
    });
  });

  describe('索引', () => {
    test('carbon_reserves 應該有 un_certificate_id 索引', async () => {
      const { rows } = await pgClient.query(`
        SELECT indexname
        FROM pg_indexes
        WHERE tablename = 'carbon_reserves'
          AND indexname = 'idx_carbon_reserves_un_cert'
      `);

      expect(rows.length).toBe(1);
    });

    test('users 應該有 wallet_address 索引', async () => {
      const { rows } = await pgClient.query(`
        SELECT indexname
        FROM pg_indexes
        WHERE tablename = 'users'
          AND indexname = 'idx_users_wallet'
      `);

      expect(rows.length).toBe(1);
    });
  });
});
