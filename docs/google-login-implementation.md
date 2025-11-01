# Google Login 實作計畫

## 目標
- 在 Next.js App Router 中串接 Supabase Auth（Google OAuth）
- Header 右上角可觸發登入/登出，顯示使用者狀態
- `/auth/callback` route 完成 code exchange，能自動判斷新舊帳號
  - 新帳號：Supabase 觸發器自動建立 `public.users` 紀錄（後端既有設計）
  - 舊帳號：直接登入並取回 session

## 技術重點
1. **Supabase Client Helpers**
   - `lib/supabase/client.ts`: `createBrowserClient`，提供給前端 Context 使用
   - `lib/supabase/server.ts`: `createServerClient`，給 Server Components 與 Route Handlers
2. **AuthProvider**
   - Client Component，包住整個 app
   - 維護 `session`、`userProfile`、`loading`
   - 導出 `useAuth()` 提供 `signInWithGoogle()`、`signOut()`
3. **Header 整合**
   - 未登入：顯示「Sign In with Google」
   - 已登入：顯示 email / avatar + `Sign out`，必要時顯示 Admin 連結
4. **OAuth Callback**
   - `app/auth/callback/route.ts` 解析 `code`、`state`
   - 使用 `createRouteHandlerClient` 呼叫 `exchangeCodeForSession`
   - 成功後 redirect 到 `/`

## 新舊帳號判斷
- Supabase Auth 會在 Google OAuth 成功後返回 session
- 透過 `supabase.auth.getUser()` 取得 `user.id`
- 伺服端/Client 可查詢 `public.users`，若不存在則表示觸發器尚未跑完，需輪詢或顯示 loading
- 實務上：以 database trigger 自動新增，前端只需根據 `session` 是否存在判斷是否登入成功

## 驗證流程
1. 本地 `npm run dev`
2. 點擊「Sign In with Google」→ OAuth → 返回 `/auth/callback`
3. 檢查 Supabase Dashboard `auth.users` 是否新增
4. Header 顯示使用者狀態，Sign out 後恢復
5. Push 後在 Vercel Preview 測試同樣流程

## 待辦摘要
1. 建立 supabase client helper + AuthProvider + hook
2. 修改 `app/layout.tsx` 以 AuthProvider 包覆
3. 改寫 `Header` 成可顯示登入狀態
4. 新增 `/auth/callback/route.ts`
5. 以 Supabase session 判斷登入/註冊狀態，完成基本流程
