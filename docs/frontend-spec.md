# Frontend Technical Specification

## Tech Stack

```yaml
Framework: Next.js 16 (App Router)
Language: TypeScript 5.9
Styling: Tailwind CSS 4.1
UI Components: Custom (可考慮 shadcn/ui)
State Management: React Context (Phase 1), Zustand (Phase 2)
Auth: Supabase Auth (@supabase/ssr)
Database Client: Supabase JS SDK
Blockchain: @solana/web3.js, @metaplex-foundation/js
Deployment: Vercel
```

---

## Directory Structure

```
cxfi-mvp/
├── app/
│   ├── layout.tsx              # Root layout with Header/Footer
│   ├── page.tsx                # Landing + Member Dashboard (/?userid=xxx)
│   ├── globals.css             # Tailwind imports
│   ├── admin/
│   │   └── page.tsx            # Admin Dashboard
│   ├── registry/
│   │   └── page.tsx            # NFT Registry
│   ├── calculator/
│   │   └── page.tsx            # Carbon Calculator
│   ├── auth/
│   │   └── callback/
│   │       └── route.ts        # OAuth callback handler
│   └── api/
│       ├── admin/
│       │   ├── reserves/route.ts    # POST /api/admin/reserves
│       │   └── mint/route.ts        # POST /api/admin/mint
│       ├── nft/
│       │   ├── purchase/route.ts    # POST /api/nft/purchase
│       │   └── burn/route.ts        # POST /api/nft/burn
│       └── user/
│           └── nfts/route.ts        # GET /api/user/nfts
│
├── components/
│   ├── Header.tsx              # 導航列 + Auth 按鈕
│   ├── Footer.tsx              # 頁尾
│   ├── Card.tsx                # 可重複使用的卡片
│   ├── auth/
│   │   ├── AuthProvider.tsx   # Supabase Auth Context
│   │   └── GoogleSignIn.tsx   # Google 登入按鈕
│   ├── admin/
│   │   ├── ReserveForm.tsx    # 新增儲備表單
│   │   └── MintNFTModal.tsx   # 鑄造 NFT 對話框
│   ├── registry/
│   │   ├── NFTCard.tsx        # NFT 卡片
│   │   └── NFTFilter.tsx      # 篩選器
│   └── calculator/
│       ├── CalculatorForm.tsx # 計算表單
│       └── ResultCard.tsx     # 結果顯示
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts          # Browser client
│   │   ├── server.ts          # Server client (cookies)
│   │   └── admin.ts           # Service role client
│   ├── solana/
│   │   ├── connection.ts      # Solana connection
│   │   ├── mint.ts            # NFT minting logic
│   │   ├── burn.ts            # NFT burning logic
│   │   └── wallet.ts          # Custodial wallet management
│   └── utils/
│       ├── carbon.ts          # 碳排放計算公式
│       └── format.ts          # 格式化函數
│
├── types/
│   ├── database.types.ts      # Supabase generated types
│   ├── nft.types.ts           # NFT 相關型別
│   └── user.types.ts          # User 相關型別
│
├── hooks/
│   ├── useAuth.ts             # Auth state hook
│   ├── useUser.ts             # User profile hook
│   └── useNFTs.ts             # User NFTs hook
│
└── public/
    ├── images/
    └── certificates/          # PDF templates
```

---

## Page Specifications

### 1. Landing Page (`/`)

**Route:** `app/page.tsx`

**Query Params:**
- `userid` (optional): 如果存在，顯示會員中心

**Components:**
```tsx
// Landing Mode
<LandingPage>
  <HeroSection />
  <FeaturesSection />
  <StatsSection />
  <CTASection />
</LandingPage>

// Member Mode (when ?userid=xxx)
<MemberDashboard>
  <UserInfoCard />
  <WalletCard />
  <MyNFTsCard />
</MemberDashboard>
```

**Data Fetching:**
```typescript
// Server Component
async function MemberDashboard({ userid }: { userid: string }) {
  const supabase = createServerClient()
  const { data: user } = await supabase
    .from('users')
    .select('*, wallet_keypairs(*)')
    .eq('id', userid)
    .single()

  const { data: nfts } = await supabase
    .from('user_purchases')
    .select('*, nft_mints(*, carbon_reserves(*))')
    .eq('user_id', userid)
    .eq('status', 'active')

  return <MemberDashboardUI user={user} nfts={nfts} />
}
```

---

### 2. Admin Dashboard (`/admin`)

**Route:** `app/admin/page.tsx`

**Auth Required:** Yes (Admin only)

**RLS Check:**
```typescript
// Middleware or API route
const isAdmin = (email: string) => {
  return ['yiidtw@gmail.com', 'sean.yuhsuan.chou@gmail.com'].includes(email)
}
```

**Components:**
```tsx
<AdminDashboard>
  <StatsOverview />        {/* 統計卡片 */}
  <ReserveForm />          {/* 新增儲備 */}
  <ReservesList />         {/* 儲備列表 */}
</AdminDashboard>
```

**API Routes:**
- `POST /api/admin/reserves` - 新增儲備
- `GET /api/admin/reserves` - 查詢儲備
- `POST /api/admin/mint` - 鑄造 NFT (Phase 2)

**Form Submission:**
```typescript
async function handleSubmit(formData: ReserveFormData) {
  const response = await fetch('/api/admin/reserves', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData)
  })

  if (response.ok) {
    toast.success('碳權儲備已新增')
    router.refresh() // Revalidate data
  }
}
```

---

### 3. NFT Registry (`/registry`)

**Route:** `app/registry/page.tsx`

**Auth Required:** No (public browsing)

**State Management:**
```typescript
const [filter, setFilter] = useState<'all' | 'available' | 'sold' | 'offset'>('all')
const [nfts, setNFTs] = useState<NFT[]>([])
```

**Data Fetching:**
```typescript
// Server Component
async function RegistryPage() {
  const supabase = createServerClient()
  const { data: nfts } = await supabase
    .from('nft_mints')
    .select(`
      *,
      carbon_reserves (*),
      user_purchases (user_id, purchased_at)
    `)
    .order('created_at', { ascending: false })

  return <RegistryUI nfts={nfts} />
}
```

**Client Component:**
```tsx
'use client'

function NFTFilter({ filter, setFilter }: FilterProps) {
  return (
    <div className="flex gap-4">
      {['all', 'available', 'sold', 'offset'].map(f => (
        <button
          key={f}
          onClick={() => setFilter(f)}
          className={filter === f ? 'active' : ''}
        >
          {labels[f]}
        </button>
      ))}
    </div>
  )
}
```

---

### 4. Carbon Calculator (`/calculator`)

**Route:** `app/calculator/page.tsx`

**Auth Required:** No

**State Management:**
```typescript
const [formData, setFormData] = useState<CalculatorInput>({
  carKm: '',
  flightHours: '',
  publicTransportKm: '',
  electricity: '',
  naturalGas: '',
  meatMeals: '',
  dairyMeals: '',
  wasteKg: '',
})

const [result, setResult] = useState<number | null>(null)
```

**Calculation Logic:**
```typescript
// lib/utils/carbon.ts
export function calculateFootprint(input: CalculatorInput): number {
  const emissions = {
    car: parseFloat(input.carKm || '0') * 0.12,
    flight: parseFloat(input.flightHours || '0') * 90,
    publicTransport: parseFloat(input.publicTransportKm || '0') * 0.04,
    electricity: parseFloat(input.electricity || '0') * 0.5,
    naturalGas: parseFloat(input.naturalGas || '0') * 2.0,
    meat: parseFloat(input.meatMeals || '0') * 3.3 * 4.33, // weekly → monthly
    dairy: parseFloat(input.dairyMeals || '0') * 1.7 * 4.33,
    waste: parseFloat(input.wasteKg || '0') * 0.5,
  }

  const totalKg = Object.values(emissions).reduce((sum, val) => sum + val, 0)
  return totalKg / 1000 // Convert to tonnes
}
```

---

## Authentication Flow

### Google OAuth Setup

**1. Supabase Auth Provider:**
```typescript
// components/auth/AuthProvider.tsx
'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { User } from '@supabase/supabase-js'

const AuthContext = createContext<{
  user: User | null
  signIn: () => Promise<void>
  signOut: () => Promise<void>
}>({
  user: null,
  signIn: async () => {},
  signOut: async () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={{ user, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
```

**2. OAuth Callback Handler:**
```typescript
// app/auth/callback/route.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')

  if (code) {
    const supabase = createRouteHandlerClient({ cookies })
    await supabase.auth.exchangeCodeForSession(code)
  }

  // Redirect to member dashboard
  return NextResponse.redirect(requestUrl.origin + '/?userid=' + user.id)
}
```

**3. Sign In Button:**
```typescript
// components/auth/GoogleSignIn.tsx
'use client'

import { useAuth } from './AuthProvider'

export function GoogleSignIn() {
  const { user, signIn, signOut } = useAuth()

  if (user) {
    return (
      <div className="flex items-center gap-3">
        <img src={user.user_metadata.avatar_url} className="w-8 h-8 rounded-full" />
        <button onClick={signOut}>登出</button>
      </div>
    )
  }

  return (
    <button onClick={signIn} className="bg-primary-600 text-white px-4 py-2 rounded-lg">
      Sign In with Google
    </button>
  )
}
```

---

## API Routes Specification

### POST /api/admin/reserves

**Request:**
```json
{
  "un_certificate_id": "CDM-2025-001",
  "project_name": "Wind Power India Phase 2",
  "total_tonnes": 50.0,
  "vintage": 2025,
  "country": "India",
  "project_type": "renewable_energy",
  "unit_price_usd": 15.0
}
```

**Response:**
```json
{
  "success": true,
  "reserve_uuid": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Implementation:**
```typescript
// app/api/admin/reserves/route.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies })

  // Check auth
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !isAdmin(user.email)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()

  const { data, error } = await supabase
    .from('carbon_reserves')
    .insert({
      ...body,
      available_tonnes: body.total_tonnes, // Initial value
    })
    .select()
    .single()

  if (error) {
    return Response.json({ error: error.message }, { status: 500 })
  }

  return Response.json({ success: true, reserve_uuid: data.reserve_uuid })
}
```

---

## Environment Variables

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://zftsohsaiqwunqmprsvh.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Server-only (not exposed to client)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc... # For admin operations
DATABASE_URL=postgresql://...
WALLET_ENCRYPTION_KEY=... # For custodial wallet encryption
SOLANA_TREASURY_PRIVATE_KEY=[1,2,3,...] # Treasury wallet
```

---

## Performance Optimization

### 1. Server Components (Default)
```typescript
// app/registry/page.tsx
export default async function RegistryPage() {
  // Fetch data on server
  const nfts = await fetchNFTs()
  return <RegistryUI nfts={nfts} />
}
```

### 2. Client Components (Interactive)
```typescript
// Only when needed: forms, filters, modals
'use client'
export function NFTFilter() { ... }
```

### 3. Image Optimization
```typescript
import Image from 'next/image'

<Image
  src={nft.image_url}
  alt={nft.project_name}
  width={400}
  height={300}
  loading="lazy"
/>
```

### 4. React Server Actions (Form submission)
```typescript
// app/admin/actions.ts
'use server'

export async function createReserve(formData: FormData) {
  const supabase = createServerClient()
  // Insert logic
  revalidatePath('/admin')
}
```

---

## Testing Strategy

### Unit Tests (Jest)
```typescript
// lib/utils/carbon.test.ts
import { calculateFootprint } from './carbon'

test('calculates carbon footprint correctly', () => {
  const input = { carKm: '100', flightHours: '2', ... }
  const result = calculateFootprint(input)
  expect(result).toBeCloseTo(0.204, 2) // 0.204 tonnes
})
```

### Integration Tests (Playwright)
```typescript
// e2e/purchase-flow.spec.ts
test('user can purchase NFT', async ({ page }) => {
  await page.goto('http://localhost:3000')
  await page.click('text=Sign In with Google')
  // ... mock OAuth
  await page.goto('/registry')
  await page.click('button:has-text("購買")')
  await expect(page.locator('text=購買成功')).toBeVisible()
})
```

---

## Deployment Checklist

- [ ] Environment variables 設定在 Vercel
- [ ] Supabase redirect URLs 包含 Vercel domain
- [ ] Google OAuth authorized origins 包含 Vercel domain
- [ ] CORS 設定（Supabase + Solana RPC）
- [ ] Build 成功（`npm run build`）
- [ ] Type checking 通過（`npm run type-check`）
- [ ] Tests 通過（`npm test`）

---

## Phase 1 Implementation Priority

1. ✅ UI 骨架（已完成）
2. ⏳ Auth integration (Google OAuth)
3. ⏳ Admin reserve form → Supabase
4. ⏳ Registry data fetching from Supabase
5. ⏳ Calculator results display
6. ⏳ Basic user profile page

**Phase 2** will add:
- Solana integration
- NFT minting/burning
- Payment flow
- Certificate generation
