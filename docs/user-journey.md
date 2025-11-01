# User Journey - CxFi MVP

## Journey 1: 新用戶購買碳權抵換

### Persona: Lisa（環保意識的上班族）
- 30 歲，科技業工作者
- 關心環保但不懂區塊鏈
- 想要抵換出差的飛行碳排放

### Journey Steps

```
1. 發現 (Discovery)
   📱 Lisa 在社群媒體看到 CxFi 廣告
   🌐 點擊連結訪問 https://cxfi.app

2. 了解 (Awareness)
   👀 看到 Landing Page：
      - Hero: "碳權抵換，透明可追溯"
      - 功能說明：UN CDM 碳權、NFT 鑄造、碳中和證書
      - 統計數字：100+ 噸碳權儲備、100% 透明追溯
   💭 想法："看起來很專業，而且說明清楚"

3. 計算碳足跡 (Calculate)
   🧮 點擊「瀏覽碳權 NFT」前，先去 /calculator
   📝 輸入資料：
      - 飛機：4 小時/月（台北-東京往返）
      - 開車：300 km/月
      - 用電：250 kWh/月
      - 肉類：5 餐/週
   📊 結果：0.67 t CO₂/月，年碳排放 8.04 t CO₂
   💡 建議："購買碳權抵換 →"

4. 瀏覽市場 (Browse)
   🏪 進入 /registry
   👁️ 看到 NFT 網格：
      - Solar Farm Kenya - 10 t - $150
      - Wind Power India - 5 t - $75
      - 每個 NFT 顯示 UN Certificate ID
   🤔 想法："我需要 1 t 就夠了，但最小單位是 5 t"

5. 註冊登入 (Sign Up)
   🔑 點擊「Sign In with Google」
   🚀 跳轉到 Google OAuth
   ✅ 授權成功 → 自動建立帳號
   🎉 系統顯示："歡迎！已為你建立託管錢包"
   💭 想法："完全不用設定錢包，好方便！"

6. 購買 NFT (Purchase)
   💳 回到 /registry，點擊「購買」Wind Power India 5 t ($75)
   📋 確認對話框：
      - 專案：Wind Power India
      - 碳權：5.0 t CO₂
      - 價格：$75 USD
      - 你的錢包：7vPh...4kZx (託管)
   ✔️ 確認購買
   ⏳ 處理中...（Solana 交易）
   ✅ 購買成功！NFT 已轉入你的錢包

7. 查看持有 (View Holdings)
   👤 進入會員中心 (/?userid=xxx)
   📦 「我的碳權 NFT」區塊：
      - Wind Power India - 5.0 t
      - 購買時間：2025-10-26
      - NFT Address: 8wQi...5lAy
      - 狀態：已持有
   🔥 按鈕：「燃燒抵換」

8. 抵換碳權 (Offset)
   🔥 點擊「燃燒抵換」
   ⚠️ 確認對話框："燃燒後 NFT 將永久銷毀，確定要抵換嗎？"
   ✔️ 確認燃燒
   🔗 執行 Solana burn 交易
   📜 生成抵換證書（PDF）：
      - 抵換者：Lisa (yiidtw@gmail.com)
      - 碳權：5.0 t CO₂
      - 專案：Wind Power India (UN: CDM-TEST-002)
      - 交易證明：Solana TX signature
      - 抵換時間：2025-10-26 15:30 UTC

9. 分享成就 (Share)
   📱 下載抵換證書
   🌐 分享到 LinkedIn："我完成了 5 噸碳抵換 🌍 #CarbonNeutral #CxFi"
   💚 感受：成就感、環保行動的實證
```

**Total Time:** 約 15 分鐘（不含 Google OAuth 和區塊鏈交易確認時間）

**Pain Points Addressed:**
- ✅ 不需要理解區塊鏈技術
- ✅ 不需要自己設定錢包、買 SOL
- ✅ 碳權來源透明（UN CDM）
- ✅ 完整追溯（UN → NFT → 燃燒）
- ✅ 永久上鏈證明

---

## Journey 2: Admin 管理碳權儲備

### Persona: Sean（CxFi 營運負責人）
- Admin: sean.yuhsuan.chou@gmail.com
- 負責從 UN CDM 採購碳權並上架

### Journey Steps

```
1. 線下採購 (Offline Purchase)
   📞 聯繫 UN CDM 碳權供應商
   💰 採購 50 t 碳權（Wind Power India）
   📄 收到 UN Certificate：CDM-2025-001

2. 登入後台 (Login)
   🔑 訪問 https://cxfi.app/admin
   🚫 未登入 → 跳轉到首頁
   🔑 Google 登入 (sean.yuhsuan.chou@gmail.com)
   ✅ 系統檢查：是 Admin → 允許訪問

3. 查看儲備狀態 (Check Inventory)
   📊 Dashboard 顯示：
      - 總儲備量：100.0 t
      - 可用儲備：85.5 t
      - 已鑄造 NFT：12 個
      - 已抵換：14.5 t
   📋 儲備列表：
      - CDM-TEST-001 | Solar Farm Kenya | 100.0 t | 85.5 t | 可用
      - CDM-TEST-002 | Wind Power India | 50.0 t | 50.0 t | 可用

4. 新增儲備 (Add Reserve)
   ➕ 填寫表單：
      - UN Certificate ID: CDM-2025-001
      - 專案名稱: Wind Power India Phase 2
      - 總噸數: 50.0
      - Vintage: 2025
      - 國家: India
      - 專案類型: renewable_energy
      - 單價: $15.00 USD/t
   💾 提交儲備
   ✅ 成功："碳權儲備已新增 (Reserve UUID: xxx)"

5. 鑄造 NFT (Phase 2)
   🎨 選擇儲備：CDM-2025-001
   📝 輸入鑄造參數：
      - 噸數: 10.0 t
      - NFT 數量: 2 個（每個 5 t）
      - 定價: $75 USD (5t × $15/t)
   🔗 呼叫 Solana Metaplex API
   ⏳ 鑄造中...
   ✅ 成功：2 個 NFT 已鑄造
   📊 可用儲備自動扣減：50.0 → 40.0 t

6. 監控銷售 (Monitor Sales)
   📈 定期查看 Dashboard
   📋 查看 user_purchases 表（後續功能）
   💰 追蹤收入和碳權流向
```

**Total Time:** 新增一筆儲備約 3 分鐘

---

## Journey 3: 訪客探索（未登入）

### Persona: John（好奇訪客）
- 從 Google 搜尋「碳中和 NFT」找到 CxFi
- 想先了解平台再決定是否註冊

### Journey Steps

```
1. 進入首頁 (Landing)
   🌐 訪問 https://cxfi.app
   👀 快速瀏覽：
      - 標題很清楚："碳權抵換，透明可追溯"
      - 看到三大功能：UN CDM、NFT 鑄造、碳中和證書
      - 統計數字給信心

2. 探索市場 (Explore Registry)
   🏪 點擊導航列「Registry」
   👁️ 看到所有 NFT（無需登入）：
      - 可以看到價格、專案資訊、UN Certificate
      - 可以篩選「可購買」
   💭 想法："原來碳權可以這樣買，很透明"

3. 試算碳足跡 (Try Calculator)
   🧮 點擊「Calculator」
   📝 輸入簡單數字玩玩看
   📊 看到結果："你的年碳排放 6.2 t CO₂"
   💡 建議購買碳權
   🤔 想法："我排放的比平均高，該做點什麼"

4. 決定註冊 (Decision Point)
   ✅ 價格合理
   ✅ 來源透明（UN CDM）
   ✅ 技術門檻低（Google 登入）
   🔑 點擊「開始使用」→ Google OAuth

5. 轉為已登入用戶
   → 回到 Journey 1
```

**Total Time:** 約 5 分鐘探索

---

## Key User Flows

### Flow 1: 快速購買（最短路徑）
```
Landing → Registry → [看中某個 NFT]
  → Click "購買" → [強制登入] → Google OAuth
  → 返回購買確認 → 完成購買
```
**Time:** ~3 分鐘（已有 Google 帳號）

### Flow 2: 完整體驗（計算 → 購買 → 抵換）
```
Landing → Calculator → [計算結果] → Registry
  → Sign In → 購買 NFT → 會員中心 → 燃燒抵換
  → 下載證書
```
**Time:** ~15 分鐘

### Flow 3: Admin 日常
```
Admin Login → Dashboard → 新增儲備 → 鑄造 NFT
  → 監控銷售
```
**Time:** ~10 分鐘/天

---

## Emotional Journey

```
😕 困惑          → Landing Page 說明很清楚
😮 驚喜          → 原來可以這麼簡單買碳權
🤔 猶豫          → Calculator 幫我算出具體數字
😊 信心          → UN CDM + 區塊鏈透明追溯
😄 滿意          → Google 登入超方便
🎉 成就感        → 完成碳抵換，拿到證書
💚 自豪          → 分享到社群媒體
```

---

## Critical Success Factors

1. **降低技術門檻**
   - Google OAuth（不用記帳密）
   - 託管錢包（不用理解助記詞）
   - 自動處理 Gas Fee

2. **建立信任**
   - UN CDM 認證碳權
   - 完整追溯鏈（UUID → NFT → TX）
   - 區塊鏈永久記錄

3. **簡化流程**
   - 從首頁到完成購買 < 5 分鐘
   - Calculator 幫助決策
   - 一鍵抵換

4. **視覺化**
   - NFT 卡片設計
   - 碳排放視覺化比較
   - 抵換證書 PDF
