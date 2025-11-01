'use client'

import { useState } from 'react'
import Link from 'next/link'

// Mock user inventory data
const mockInventory = [
  {
    id: '1',
    mintAddress: '7vPh...4kZx',
    unCertificateId: 'CDM-TEST-001',
    projectName: 'Solar Farm Kenya',
    tonnes: 10.0,
    vintage: 2024,
    country: 'Kenya',
    projectType: 'renewable_energy',
    purchaseDate: '2025-01-15',
    purchasePrice: 150.0,
    status: 'owned',
    imageUrl: null,
  },
  {
    id: '2',
    mintAddress: '8wQi...5lAy',
    unCertificateId: 'CDM-TEST-002',
    projectName: 'Wind Power India',
    tonnes: 5.0,
    vintage: 2024,
    country: 'India',
    projectType: 'renewable_energy',
    purchaseDate: '2025-01-20',
    purchasePrice: 75.0,
    status: 'owned',
    imageUrl: null,
  },
  {
    id: '3',
    mintAddress: '9xRj...6mBz',
    unCertificateId: 'CDM-TEST-003',
    projectName: 'Reforestation Brazil',
    tonnes: 15.0,
    vintage: 2023,
    country: 'Brazil',
    projectType: 'forestry',
    purchaseDate: '2024-12-10',
    purchasePrice: 225.0,
    status: 'owned',
    imageUrl: null,
  },
  {
    id: '4',
    mintAddress: '3aKs...7nCx',
    unCertificateId: 'CDM-TEST-004',
    projectName: 'Hydro Power Vietnam',
    tonnes: 8.0,
    vintage: 2024,
    country: 'Vietnam',
    projectType: 'renewable_energy',
    purchaseDate: '2025-01-05',
    purchasePrice: 120.0,
    status: 'offset',
    offsetDate: '2025-01-25',
    certificateUrl: '#',
  },
]

type NFTStatus = 'owned' | 'offset'
type ProjectType = 'renewable_energy' | 'forestry' | 'all'

export default function InventoryPage() {
  const [statusFilter, setStatusFilter] = useState<NFTStatus | 'all'>('all')
  const [projectTypeFilter, setProjectTypeFilter] = useState<ProjectType>('all')

  // Calculate stats
  const totalNFTs = mockInventory.length
  const ownedNFTs = mockInventory.filter((nft) => nft.status === 'owned')
  const offsetNFTs = mockInventory.filter((nft) => nft.status === 'offset')
  const totalTonnes = mockInventory.reduce((sum, nft) => sum + nft.tonnes, 0)
  const offsetTonnes = offsetNFTs.reduce((sum, nft) => sum + nft.tonnes, 0)
  const totalInvested = mockInventory.reduce((sum, nft) => sum + nft.purchasePrice, 0)

  // Filter NFTs
  let filteredNFTs = mockInventory
  if (statusFilter !== 'all') {
    filteredNFTs = filteredNFTs.filter((nft) => nft.status === statusFilter)
  }
  if (projectTypeFilter !== 'all') {
    filteredNFTs = filteredNFTs.filter((nft) => nft.projectType === projectTypeFilter)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-50 via-white to-primary-50/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-2xl">💼</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-dark-900">我的碳權庫存</h1>
              <p className="text-dark-600 mt-1">管理你持有的碳權 NFT 與抵換記錄</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {/* Total NFTs */}
          <div className="group card-hover bg-white rounded-2xl p-6 shadow-lg border border-dark-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-dark-600">總 NFT 數量</span>
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <span className="text-xl">📦</span>
              </div>
            </div>
            <div className="text-3xl font-bold text-dark-900">{totalNFTs}</div>
            <div className="text-xs text-dark-500 mt-2">
              持有 {ownedNFTs.length} · 已抵換 {offsetNFTs.length}
            </div>
          </div>

          {/* Total Tonnes */}
          <div className="group card-hover bg-white rounded-2xl p-6 shadow-lg border border-dark-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-dark-600">碳權總量</span>
              <div className="w-10 h-10 bg-accent-100 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <span className="text-xl">🌱</span>
              </div>
            </div>
            <div className="text-3xl font-bold text-dark-900">{totalTonnes.toFixed(1)}</div>
            <div className="text-xs text-dark-500 mt-2">噸 CO₂ 當量</div>
          </div>

          {/* Offset Impact */}
          <div className="group card-hover bg-white rounded-2xl p-6 shadow-lg border border-dark-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-dark-600">已抵換</span>
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <span className="text-xl">🔥</span>
              </div>
            </div>
            <div className="text-3xl font-bold text-dark-900">{offsetTonnes.toFixed(1)}</div>
            <div className="text-xs text-dark-500 mt-2">噸 CO₂ 已中和</div>
          </div>

          {/* Total Investment */}
          <div className="group card-hover bg-white rounded-2xl p-6 shadow-lg border border-dark-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-dark-600">總投資金額</span>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <span className="text-xl">💰</span>
              </div>
            </div>
            <div className="text-3xl font-bold text-dark-900">${totalInvested.toFixed(0)}</div>
            <div className="text-xs text-dark-500 mt-2">USD</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-dark-100 mb-8">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            {/* Status Filter */}
            <div className="flex-1">
              <label className="text-sm font-medium text-dark-700 mb-3 block">狀態篩選</label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    statusFilter === 'all'
                      ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg shadow-primary-500/30'
                      : 'bg-dark-50 text-dark-700 hover:bg-dark-100'
                  }`}
                >
                  全部
                </button>
                <button
                  onClick={() => setStatusFilter('owned')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    statusFilter === 'owned'
                      ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg shadow-primary-500/30'
                      : 'bg-dark-50 text-dark-700 hover:bg-dark-100'
                  }`}
                >
                  持有中
                </button>
                <button
                  onClick={() => setStatusFilter('offset')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    statusFilter === 'offset'
                      ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg shadow-primary-500/30'
                      : 'bg-dark-50 text-dark-700 hover:bg-dark-100'
                  }`}
                >
                  已抵換
                </button>
              </div>
            </div>

            {/* Project Type Filter */}
            <div className="flex-1">
              <label className="text-sm font-medium text-dark-700 mb-3 block">專案類型</label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setProjectTypeFilter('all')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    projectTypeFilter === 'all'
                      ? 'bg-gradient-to-r from-accent-600 to-accent-700 text-white shadow-lg shadow-accent-500/30'
                      : 'bg-dark-50 text-dark-700 hover:bg-dark-100'
                  }`}
                >
                  全部
                </button>
                <button
                  onClick={() => setProjectTypeFilter('renewable_energy')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    projectTypeFilter === 'renewable_energy'
                      ? 'bg-gradient-to-r from-accent-600 to-accent-700 text-white shadow-lg shadow-accent-500/30'
                      : 'bg-dark-50 text-dark-700 hover:bg-dark-100'
                  }`}
                >
                  再生能源
                </button>
                <button
                  onClick={() => setProjectTypeFilter('forestry')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    projectTypeFilter === 'forestry'
                      ? 'bg-gradient-to-r from-accent-600 to-accent-700 text-white shadow-lg shadow-accent-500/30'
                      : 'bg-dark-50 text-dark-700 hover:bg-dark-100'
                  }`}
                >
                  造林
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* NFT Grid */}
        {filteredNFTs.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredNFTs.map((nft) => (
              <NFTInventoryCard key={nft.id} nft={nft} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-16 shadow-lg border border-dark-100 text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-dark-900 mb-2">沒有找到符合條件的 NFT</h3>
            <p className="text-dark-600 mb-6">試試調整篩選條件或前往市場購買新的碳權 NFT</p>
            <Link href="/registry">
              <button className="bg-gradient-to-r from-primary-600 to-primary-700 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-primary-500/50 transition-all duration-300 hover:scale-105">
                前往市場
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

function NFTInventoryCard({ nft }: { nft: typeof mockInventory[0] }) {
  const projectTypeConfig = {
    renewable_energy: { icon: '⚡', label: 'Renewable Energy', color: 'from-blue-400 to-blue-600' },
    forestry: { icon: '🌳', label: 'Forestry', color: 'from-green-400 to-green-600' },
  }

  const projectType = projectTypeConfig[nft.projectType as keyof typeof projectTypeConfig]

  // Get tonnes color theme (same as registry)
  const getTonnesColorTheme = (tonnes: number) => {
    if (tonnes >= 20) return {
      bg: 'from-emerald-600 to-teal-700',
      text: 'text-emerald-50',
      size: 'text-4xl',
      padding: 'px-5 py-3'
    }
    if (tonnes >= 10) return {
      bg: 'from-emerald-500 to-teal-600',
      text: 'text-emerald-50',
      size: 'text-3xl',
      padding: 'px-4 py-2.5'
    }
    if (tonnes >= 5) return {
      bg: 'from-green-500 to-emerald-600',
      text: 'text-green-50',
      size: 'text-3xl',
      padding: 'px-4 py-2'
    }
    return {
      bg: 'from-lime-500 to-green-600',
      text: 'text-lime-50',
      size: 'text-2xl',
      padding: 'px-3 py-2'
    }
  }

  const getCountryFlag = (country: string) => {
    const flags: Record<string, string> = {
      China: '🇨🇳',
      India: '🇮🇳',
      Kenya: '🇰🇪',
      Brazil: '🇧🇷',
      Vietnam: '🇻🇳',
      USA: '🇺🇸',
    }
    return flags[country] || '🌍'
  }

  const colorTheme = getTonnesColorTheme(nft.tonnes)
  const isBurned = nft.status === 'offset'

  return (
    <div className={`hover:shadow-xl transition-all duration-300 border-2 border-gray-400 bg-gradient-to-br from-slate-50 to-gray-100 rounded-lg ${isBurned ? 'relative' : ''}`}>
      {/* Mock NFT Image (gradient instead of real image) */}
      <div className="relative h-48 bg-white rounded-lg overflow-hidden mb-4 border-2 border-gray-400 shadow-md">
        <div className={`w-full h-full bg-gradient-to-br ${projectType.color} flex items-center justify-center`}>
          <div className="text-center text-white">
            <div className="text-6xl mb-2">{projectType.icon}</div>
            <div className="text-sm font-semibold opacity-90">{projectType.label}</div>
          </div>
        </div>

        {/* Burned Overlay */}
        {isBurned && (
          <div className="absolute inset-0 bg-gray-400 bg-opacity-70 flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl mb-2">🔥</div>
              <div className="text-white font-bold text-lg">已銷毀</div>
            </div>
          </div>
        )}

        {/* Carbon Tonnes Overlay */}
        <div className={`absolute top-3 right-3 bg-gradient-to-br ${colorTheme.bg} ${colorTheme.text} ${colorTheme.padding} rounded-lg shadow-lg ${isBurned ? 'opacity-50' : ''}`}>
          <div className={`${colorTheme.size} font-black leading-none`}>{nft.tonnes}</div>
          <div className="text-xs font-semibold">tonnes CO₂e</div>
        </div>
      </div>

      {/* NFT Info */}
      <div className="space-y-3 p-4">
        {/* Project Name */}
        <div>
          <h3 className="font-bold text-lg leading-tight line-clamp-2">
            {nft.projectName}
          </h3>
        </div>

        {/* Country Badge */}
        <div className="flex items-center gap-2">
          <span className="text-2xl">{getCountryFlag(nft.country)}</span>
          <span className="px-3 py-1 bg-blue-100 text-blue-800 font-bold text-sm rounded-full">
            {nft.country}
          </span>
        </div>

        {/* Owner (假資料所以顯示 "你") */}
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-3 border-2 border-blue-200">
          <div className="flex justify-between items-center">
            <span className="text-sm font-bold text-blue-900">👤 持有者</span>
            <span className="font-mono text-sm font-bold text-blue-700">你</span>
          </div>
        </div>

        {/* Key Info */}
        <div className="space-y-1.5 text-sm text-gray-600 border-t pt-3">
          <div className="flex justify-between">
            <span className="font-medium">UN Certificate:</span>
            <span className="font-mono text-xs font-semibold text-primary-600">
              {nft.unCertificateId}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Project Type:</span>
            <span className="text-xs">{projectType.label}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Vintage:</span>
            <span className="font-semibold">{nft.vintage}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Purchase Date:</span>
            <span className="text-xs">{nft.purchaseDate}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-2">
          <button
            disabled={isBurned}
            className={`py-2 rounded-lg transition font-medium text-sm ${
              isBurned
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            移轉
          </button>
          <button
            className={`py-2 rounded-lg transition font-medium text-sm ${
              isBurned
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-red-600 text-white hover:bg-red-700'
            }`}
          >
            {isBurned ? '復原' : '銷毀'}
          </button>
        </div>

        {/* 移除「查看完整資料」按鈕 - 因為是假資料 */}
      </div>
    </div>
  )
}
