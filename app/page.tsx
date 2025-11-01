'use client'

import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Card, { CardHeader } from '@/components/Card'
import WaitlistModal from '@/components/WaitlistModal'

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <HomePageContent />
    </Suspense>
  )
}

function HomePageContent() {
  const searchParams = useSearchParams()
  const userid = searchParams.get('userid')

  // If userid exists, show member dashboard
  if (userid) {
    return <MemberDashboard userid={userid} />
  }

  // Otherwise, show landing page
  return <LandingPage />
}

function LandingPage() {
  const [showWaitlist, setShowWaitlist] = useState(false)

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-primary-50/30 via-white to-white">
      {/* Stripe-style subtle gradient blobs */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-br from-primary-100/40 to-transparent rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-to-tr from-accent-100/30 to-transparent rounded-full blur-3xl"></div>

      {/* Hero Section - Stripe Style */}
      <section className="relative max-w-6xl mx-auto px-6 sm:px-8 lg:px-12 pt-32 pb-24">
        <div className="text-center space-y-8 animate-fade-in">
          {/* Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 bg-white/80 backdrop-blur-md rounded-full border border-primary-200/60 shadow-sm hover:shadow-md transition-shadow">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-600"></span>
            </span>
            <span className="text-sm font-medium text-dark-700">Built on Solana Blockchain</span>
          </div>

          {/* Main Headline */}
          <div className="space-y-6">
            <h1 className="text-6xl sm:text-7xl lg:text-8xl font-extrabold text-dark-900 tracking-tight leading-none">
              微型碳權 RWA
            </h1>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
              見證你對地球的愛
            </h2>
          </div>

          {/* Subtitle */}
          <p className="text-xl sm:text-2xl text-dark-600 max-w-3xl mx-auto leading-relaxed font-light">
            傳統金融 × Web3 × 碳權 = 綠色新經濟
          </p>

          {/* CTA Button */}
          <div className="pt-4">
            <Link href="/registry">
              <button className="group relative inline-flex items-center gap-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white px-10 py-5 rounded-2xl font-semibold text-lg shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40 transition-all duration-300 hover:scale-105">
                <span>瀏覽碳權 NFT</span>
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features - Stripe Style */}
      <section className="relative max-w-6xl mx-auto px-6 sm:px-8 lg:px-12 py-32">
        <div className="text-center mb-20 space-y-4">
          <h2 className="text-4xl sm:text-5xl font-bold text-dark-900">核心功能</h2>
          <p className="text-xl text-dark-600 max-w-2xl mx-auto">結合 Web3 與環保，打造可信任的碳權生態系統</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="group bg-white rounded-3xl p-10 shadow-sm hover:shadow-xl transition-all duration-300 border border-primary-100/50">
            <div className="mb-6">
              <span className="text-4xl">🌱</span>
            </div>
            <h3 className="text-2xl font-semibold text-dark-900 mb-4">UN CDM 碳權</h3>
            <p className="text-dark-600 leading-relaxed text-lg">從聯合國 CDM 平台採購認證碳權，確保真實有效</p>
          </div>

          <div className="group bg-white rounded-3xl p-10 shadow-sm hover:shadow-xl transition-all duration-300 border border-primary-100/50">
            <div className="mb-6">
              <span className="text-4xl">🔗</span>
            </div>
            <h3 className="text-2xl font-semibold text-dark-900 mb-4">NFT 鑄造</h3>
            <p className="text-dark-600 leading-relaxed text-lg">碳權鑄造為 Solana NFT，完整追溯從源頭到抵換</p>
          </div>

          <div className="group bg-white rounded-3xl p-10 shadow-sm hover:shadow-xl transition-all duration-300 border border-primary-100/50">
            <div className="mb-6">
              <span className="text-4xl">🔥</span>
            </div>
            <h3 className="text-2xl font-semibold text-dark-900 mb-4">碳中和證書</h3>
            <p className="text-dark-600 leading-relaxed text-lg">燃燒 NFT 完成抵換，獲得永久上鏈的抵換證書</p>
          </div>
        </div>
      </section>

      {/* Use Case - Horizontal Layout */}
      <section className="relative max-w-6xl mx-auto px-6 sm:px-8 lg:px-12 py-32">
        <div className="text-center mb-20 space-y-4">
          <h2 className="text-4xl sm:text-5xl font-bold text-dark-900">為什麼選擇 CxFi？</h2>
          <p className="text-xl text-dark-600 max-w-2xl mx-auto">解決傳統 CDM 購買的痛點，讓碳中和變得簡單</p>
        </div>

        {/* Horizontal Case Study */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-lg border border-primary-100/50">
          <div className="grid md:grid-cols-2 gap-0">
            {/* Left: Content */}
            <div className="p-12 flex flex-col justify-center">
              <div className="mb-6">
                <span className="text-5xl mb-4 inline-block">🎉</span>
                <h3 className="text-3xl font-semibold text-dark-900 mb-3">活動碳中和</h3>
                <p className="text-lg text-dark-600">舉辦黑客松、音樂節、企業年會？</p>
              </div>

              <div className="space-y-5 mb-8">
                <div className="flex items-start gap-3">
                  <span className="text-red-500 mt-1 text-2xl">❌</span>
                  <div>
                    <p className="font-semibold text-dark-800 text-lg mb-1">傳統 CDM 購買</p>
                    <p className="text-base text-dark-600 leading-relaxed">需要聯繫多個機構、填寫複雜表單、等待數週審核</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-green-500 mt-1 text-2xl">✅</span>
                  <div>
                    <p className="font-semibold text-dark-800 text-lg mb-1">CxFi 碳權 NFT</p>
                    <p className="text-base text-dark-600 leading-relaxed">3 分鐘完成購買，立即獲得可追溯的 NFT 證書，活動結束後一鍵銷毀完成 offset</p>
                  </div>
                </div>
              </div>

              <div className="bg-primary-50/70 rounded-2xl p-6 border border-primary-100">
                <p className="text-base text-primary-900 leading-relaxed">
                  <span className="font-semibold">真實案例：</span>
                  某 Web3 黑客松購買 5 噸碳權 NFT，活動後公開銷毀，所有參與者都能在區塊鏈上驗證
                </p>
              </div>
            </div>

            {/* Right: Image */}
            <div className="bg-gradient-to-br from-primary-50 to-primary-100 p-12 flex items-center justify-center">
              <div className="text-center">
                <div className="text-8xl mb-6">🌍</div>
                <div className="text-6xl font-bold text-primary-600 mb-2">5</div>
                <div className="text-xl text-primary-700 font-semibold">tonnes CO₂e</div>
                <div className="text-sm text-primary-600 mt-4">已成功抵換</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats - Stripe Style */}
      <section className="relative bg-gradient-to-br from-dark-900 to-dark-800 text-white py-32 my-32">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjAzIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-40"></div>

        <div className="relative max-w-6xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid md:grid-cols-3 gap-16 text-center">
            <div className="group">
              <div className="text-6xl lg:text-7xl font-bold mb-4 bg-gradient-to-r from-primary-400 to-primary-300 bg-clip-text text-transparent group-hover:scale-110 transition-transform inline-block">4</div>
              <div className="text-dark-300 font-medium text-lg">台大學生創始團隊</div>
            </div>
            <div className="group">
              <div className="text-6xl lg:text-7xl font-bold mb-4 bg-gradient-to-r from-primary-400 to-primary-300 bg-clip-text text-transparent group-hover:scale-110 transition-transform inline-block">1</div>
              <div className="text-dark-300 font-medium text-lg">碳抵換信用卡</div>
            </div>
            <div className="group">
              <div className="text-6xl lg:text-7xl font-bold mb-4 bg-gradient-to-r from-primary-400 to-primary-300 bg-clip-text text-transparent group-hover:scale-110 transition-transform inline-block">100%</div>
              <div className="text-dark-300 font-medium text-lg">透明追溯</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA - Stripe Style */}
      <section className="relative max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 py-32 text-center">
        <div className="bg-gradient-to-br from-primary-50 to-white rounded-[3rem] p-16 shadow-sm border border-primary-100">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-dark-900">立即開始你的<br />碳中和之旅</h2>
          <p className="text-xl text-dark-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            搶先體驗微型碳權 NFT，我們會在開放時通知你
          </p>
          <button
            onClick={() => setShowWaitlist(true)}
            className="group inline-flex items-center gap-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white px-12 py-6 rounded-2xl font-semibold text-xl shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40 transition-all duration-300 hover:scale-105"
          >
            <span>加入 Waitlist</span>
            <svg className="w-6 h-6 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>
      </section>

      {/* Waitlist Modal */}
      <WaitlistModal isOpen={showWaitlist} onClose={() => setShowWaitlist(false)} />
    </div>
  )
}

function MemberDashboard({ userid }: { userid: string }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold mb-8">會員管理中心</h1>

      {/* User Info */}
      <Card className="mb-8">
        <CardHeader title="個人資訊" subtitle={`User ID: ${userid}`} />
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Email:</span>
            <span className="font-medium">user@example.com</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">錢包類型:</span>
            <span className="font-medium">託管錢包</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">會員等級:</span>
            <span className="font-medium">一般會員</span>
          </div>
        </div>
      </Card>

      {/* Wallet Info */}
      <Card className="mb-8">
        <CardHeader title="錢包資訊" subtitle="你的 Solana 託管錢包" />
        <div className="space-y-4">
          <div>
            <label className="text-sm text-gray-600">錢包地址</label>
            <div className="mt-1 p-3 bg-gray-50 rounded font-mono text-sm break-all">
              7vPh...4kZx (範例)
            </div>
          </div>
          <button className="text-primary-600 text-sm font-medium hover:text-primary-700">
            綁定自己的錢包 (Self-Custody) →
            </button>
        </div>
      </Card>

      {/* My NFTs */}
      <Card>
        <CardHeader title="我的碳權 NFT" subtitle="查看你持有的碳權 NFT" />
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-4">📦</div>
          <p>你還沒有持有任何碳權 NFT</p>
          <Link href="/registry">
            <button className="mt-4 text-primary-600 font-medium hover:text-primary-700">
              前往市場購買 →
            </button>
          </Link>
        </div>
      </Card>
    </div>
  )
}
