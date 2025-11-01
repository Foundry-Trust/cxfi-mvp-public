/**
 * Authentication Tests
 * 測試 Google OAuth 設定
 */

import { describe, test, expect, beforeAll } from '@jest/globals';
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// 檢查是否有必要的環境變數，如果沒有就跳過所有測試
const hasRequiredEnv = supabaseUrl && supabaseKey;
const describeOrSkip = hasRequiredEnv ? describe : describe.skip;

describeOrSkip('Authentication Tests', () => {
  let supabase;

  beforeAll(() => {
    supabase = createClient(supabaseUrl, supabaseKey);
  });

  describe('Supabase Auth 配置', () => {
    test('應該能初始化 Supabase Auth 客戶端', () => {
      expect(supabase.auth).toBeDefined();
    });

    test('Auth API 應該可訪問', async () => {
      // 嘗試取得 session（應該是 null，因為沒登入）
      const { data, error } = await supabase.auth.getSession();

      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(data.session).toBeNull(); // 未登入狀態
    });
  });

  describe('Google OAuth Provider', () => {
    test('應該能建立 Google OAuth URL', async () => {
      // 這個測試會驗證 Google provider 是否正確配置
      // 但不會實際登入（需要瀏覽器環境）
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: 'http://localhost:3000/auth/callback',
          skipBrowserRedirect: true, // 不要實際重定向
        },
      });

      // 如果 Google provider 沒配置好，這裡會出錯
      expect(error).toBeNull();
      expect(data).toBeDefined();
      expect(data.url).toBeDefined();
      // Supabase 使用代理 URL，所以檢查是否包含 authorize 和 provider=google
      expect(data.url).toContain('authorize');
      expect(data.url).toContain('provider=google');
    });

    test('OAuth URL 應該包含正確的 redirect_to 參數', async () => {
      const { data } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: 'http://localhost:3000/auth/callback',
          skipBrowserRedirect: true,
        },
      });

      // Supabase 的 OAuth URL 使用 redirect_to 參數而非 redirect_uri
      expect(data.url).toBeDefined();
      expect(data.url).toContain('redirect_to=');
      expect(decodeURIComponent(data.url)).toContain('localhost:3000/auth/callback');
    });
  });

  describe('Session 管理', () => {
    test('未登入時應該沒有 session', async () => {
      const { data: { session } } = await supabase.auth.getSession();
      expect(session).toBeNull();
    });

    test('未登入時應該沒有 user', async () => {
      const { data: { user } } = await supabase.auth.getUser();
      expect(user).toBeNull();
    });
  });

  describe('Auth State 監聽器', () => {
    test('應該能註冊 auth state 變更監聽器', () => {
      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        // 這只是測試能否註冊，不會實際觸發
      });

      expect(data).toBeDefined();
      expect(data.subscription).toBeDefined();

      // 清理
      data.subscription.unsubscribe();
    });
  });
});
