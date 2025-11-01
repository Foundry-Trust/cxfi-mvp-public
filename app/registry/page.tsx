'use client'

import { useState } from 'react'
import Card from '@/components/Card'
import Image from 'next/image'
import nftsData from '@/data/nfts.json'

type NFT = {
  id: string
  mintAddress: string
  name: string
  symbol: string
  description: string
  imageIpfs: string
  imageGateway: string
  metadataIpfs: string
  metadataGateway: string
  explorerUrl: string
  unCertificateUrl: string
  attributes: {
    unCertificateId: string
    unOrderId: string
    tonnesCo2e: number
    projectName: string
    projectType: string
    country: string
    region: string
    vintageYear: string
    retirementDate: string
    serialNumberStart: string
    serialNumberEnd: string
    platform: string
    mintedOn: string
    reserveUuid: string
    offsetPurpose: string
  }
}

export default function RegistryPage() {
  const [selectedNFT, setSelectedNFT] = useState<NFT | null>(null)
  const [nftStates, setNftStates] = useState<Record<string, { owner: string; isBurned: boolean }>>({
    '1': { owner: '8gLm...RtmF', isBurned: false },
    '2': { owner: '8gLm...RtmF', isBurned: false },
  })
  const [transferModalNft, setTransferModalNft] = useState<NFT | null>(null)
  const [newOwner, setNewOwner] = useState('')

  const nfts = nftsData as NFT[]

  const handleTransfer = (nftId: string) => {
    if (newOwner.trim()) {
      setNftStates(prev => ({
        ...prev,
        [nftId]: { ...prev[nftId], owner: newOwner.trim() }
      }))
      setNewOwner('')
      setTransferModalNft(null)
    }
  }

  const handleBurn = (nftId: string) => {
    setNftStates(prev => ({
      ...prev,
      [nftId]: { ...prev[nftId], isBurned: true }
    }))
  }

  const handleRestore = (nftId: string) => {
    setNftStates(prev => ({
      ...prev,
      [nftId]: { ...prev[nftId], isBurned: false }
    }))
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">碳權 NFT Marketplace</h1>
        <p className="text-gray-600">
          瀏覽已鑄造的碳權 NFT - 所有資料皆來自 Solana 區塊鏈和 IPFS
        </p>
      </div>

      {/* NFT Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {nfts.map((nft) => (
          <NFTCard
            key={nft.id}
            nft={nft}
            owner={nftStates[nft.id]?.owner || 'Unknown'}
            isBurned={nftStates[nft.id]?.isBurned || false}
            onClick={() => setSelectedNFT(nft)}
            onTransfer={() => setTransferModalNft(nft)}
            onBurn={() => handleBurn(nft.id)}
            onRestore={() => handleRestore(nft.id)}
          />
        ))}
      </div>

      {nfts.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-4">🔍</div>
          <p>目前沒有碳權 NFT</p>
        </div>
      )}

      {/* Modal */}
      {selectedNFT && (
        <NFTDetailModal nft={selectedNFT} onClose={() => setSelectedNFT(null)} />
      )}

      {/* Transfer Modal */}
      {transferModalNft && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setTransferModalNft(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold text-dark-900 mb-4">移轉 NFT</h2>
            <p className="text-dark-600 mb-6 text-sm">
              將 <span className="font-semibold">{transferModalNft.name}</span> 移轉給新的持有者
            </p>
            <div className="mb-6">
              <label className="block text-sm font-medium text-dark-700 mb-2">
                新持有者地址 *
              </label>
              <input
                type="text"
                value={newOwner}
                onChange={(e) => setNewOwner(e.target.value)}
                placeholder="請輸入 Solana 地址或簡稱..."
                className="w-full px-4 py-2.5 border border-dark-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
              />
              <p className="text-xs text-dark-500 mt-1.5">
                例如：AbC1...XyZ9 或 alice.sol
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setTransferModalNft(null)
                  setNewOwner('')
                }}
                className="flex-1 px-4 py-2.5 border border-dark-300 text-dark-700 rounded-lg hover:bg-dark-50 transition font-medium"
              >
                取消
              </button>
              <button
                onClick={() => handleTransfer(transferModalNft.id)}
                disabled={!newOwner.trim()}
                className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                確認移轉
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

interface NFTCardProps {
  nft: NFT
  owner: string
  isBurned: boolean
  onClick: () => void
  onTransfer: () => void
  onBurn: () => void
  onRestore: () => void
}

function NFTCard({ nft, owner, isBurned, onClick, onTransfer, onBurn, onRestore }: NFTCardProps) {
  // 根據碳排量設定顏色主題和尺寸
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
    if (tonnes >= 2) return {
      bg: 'from-lime-500 to-green-600',
      text: 'text-lime-50',
      size: 'text-2xl',
      padding: 'px-3 py-2'
    }
    return {
      bg: 'from-yellow-500 to-lime-600',
      text: 'text-yellow-50',
      size: 'text-2xl',
      padding: 'px-3 py-1.5'
    }
  }

  // 國家旗幟 emoji
  const getCountryFlag = (country: string) => {
    const flags: Record<string, string> = {
      China: '🇨🇳',
      India: '🇮🇳',
      Kenya: '🇰🇪',
      Brazil: '🇧🇷',
      USA: '🇺🇸',
    }
    return flags[country] || '🌍'
  }

  const colorTheme = getTonnesColorTheme(nft.attributes.tonnesCo2e)

  return (
    <Card className={`hover:shadow-xl transition-all duration-300 cursor-pointer border-2 border-gray-400 bg-gradient-to-br from-slate-50 to-gray-100 ${isBurned ? 'relative' : ''}`}>
      {/* Real NFT Image from IPFS */}
      <div
        className="relative h-48 bg-white rounded-lg overflow-hidden mb-4 border-2 border-gray-400 shadow-md"
        onClick={onClick}
      >
        <Image
          src={nft.imageGateway}
          alt={nft.name}
          fill
          className="object-contain"
          unoptimized
        />
        {/* Burned Overlay */}
        {isBurned && (
          <div className="absolute inset-0 bg-gray-400 bg-opacity-70 flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl mb-2">🔥</div>
              <div className="text-white font-bold text-lg">已銷毀</div>
            </div>
          </div>
        )}
        {/* Carbon Tonnes Overlay - 超突出顯示 */}
        <div
          className={`absolute top-3 right-3 bg-gradient-to-br ${colorTheme.bg} ${colorTheme.text} ${colorTheme.padding} rounded-lg shadow-lg ${isBurned ? 'opacity-50' : ''}`}
        >
          <div className={`${colorTheme.size} font-black leading-none`}>{nft.attributes.tonnesCo2e}</div>
          <div className="text-xs font-semibold">tonnes CO₂e</div>
        </div>
      </div>

      {/* NFT Info */}
      <div className="space-y-3">
        {/* Project Name - 粗體突出 */}
        <div onClick={onClick}>
          <h3 className="font-bold text-lg leading-tight line-clamp-2">
            {nft.attributes.projectName}
          </h3>
        </div>

        {/* Country Badge - 突出顯示 */}
        <div className="flex items-center gap-2" onClick={onClick}>
          <span className="text-2xl">{getCountryFlag(nft.attributes.country)}</span>
          <span className="px-3 py-1 bg-blue-100 text-blue-800 font-bold text-sm rounded-full">
            {nft.attributes.country}
          </span>
          <span className="text-sm text-gray-600">{nft.attributes.region}</span>
        </div>

        {/* Owner - 超明顯 */}
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-3 border-2 border-blue-200">
          <div className="flex justify-between items-center">
            <span className="text-sm font-bold text-blue-900">👤 持有者</span>
            <span className="font-mono text-sm font-bold text-blue-700">
              {owner}
            </span>
          </div>
        </div>

        {/* Key Info */}
        <div className="space-y-1.5 text-sm text-gray-600 border-t pt-3" onClick={onClick}>
          <div className="flex justify-between">
            <span className="font-medium">UN Certificate:</span>
            <span className="font-mono text-xs font-semibold text-primary-600">
              {nft.attributes.unCertificateId}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Project Type:</span>
            <span className="text-xs">{nft.attributes.projectType}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Vintage:</span>
            <span className="font-semibold">{nft.attributes.vintageYear}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Mint Address:</span>
            <span className="font-mono text-xs truncate max-w-[140px]">
              {nft.mintAddress.slice(0, 8)}...{nft.mintAddress.slice(-6)}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-2">
          <button
            onClick={(e) => {
              e.stopPropagation()
              if (!isBurned) onTransfer()
            }}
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
            onClick={(e) => {
              e.stopPropagation()
              if (isBurned) {
                onRestore()
              } else {
                onBurn()
              }
            }}
            className={`py-2 rounded-lg transition font-medium text-sm ${
              isBurned
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-red-600 text-white hover:bg-red-700'
            }`}
          >
            {isBurned ? '復原' : '銷毀'}
          </button>
        </div>

        {/* View Details Button */}
        <button
          onClick={onClick}
          className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition font-medium"
        >
          查看完整資料
        </button>
      </div>
    </Card>
  )
}

function NFTDetailModal({ nft, onClose }: { nft: NFT; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold">{nft.name}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-3xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Image */}
          <div className="relative h-64 bg-gray-100 rounded-lg overflow-hidden">
            <Image
              src={nft.imageGateway}
              alt={nft.name}
              fill
              className="object-cover"
              unoptimized
            />
          </div>

          {/* Description */}
          <div>
            <h3 className="font-bold text-lg mb-2">描述</h3>
            <p className="text-gray-700 whitespace-pre-line text-sm">{nft.description}</p>
          </div>

          {/* Attributes */}
          <div>
            <h3 className="font-bold text-lg mb-3">屬性</h3>
            <div className="grid md:grid-cols-2 gap-3">
              {Object.entries(nft.attributes).map(([key, value]) => (
                <div key={key} className="bg-gray-50 px-4 py-3 rounded-lg">
                  <div className="text-xs text-gray-500 uppercase mb-1">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </div>
                  <div className="font-semibold text-sm">{value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* IPFS & Links */}
          <div>
            <h3 className="font-bold text-lg mb-3">驗證連結</h3>
            <div className="space-y-2">
              <a
                href={nft.explorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-purple-50 hover:bg-purple-100 px-4 py-3 rounded-lg transition"
              >
                <div className="text-sm font-medium text-purple-900">
                  🔗 View on Solana Explorer (Devnet)
                </div>
                <div className="text-xs text-purple-700 font-mono truncate mt-1">
                  {nft.mintAddress}
                </div>
              </a>

              <a
                href={nft.unCertificateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-blue-50 hover:bg-blue-100 px-4 py-3 rounded-lg transition"
              >
                <div className="text-sm font-medium text-blue-900">
                  🌍 Verify on UN Climate Neutral Now
                </div>
                <div className="text-xs text-blue-700 truncate mt-1">
                  {nft.attributes.unCertificateId}
                </div>
              </a>

              <a
                href={`https://ipfs.io/ipfs/${nft.metadataIpfs.replace('ipfs://', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-green-50 hover:bg-green-100 px-4 py-3 rounded-lg transition"
              >
                <div className="text-sm font-medium text-green-900">📄 View Metadata on IPFS</div>
                <div className="text-xs text-green-700 font-mono truncate mt-1">
                  {nft.metadataIpfs}
                </div>
              </a>

              <a
                href={`https://ipfs.io/ipfs/${nft.imageIpfs.replace('ipfs://', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-yellow-50 hover:bg-yellow-100 px-4 py-3 rounded-lg transition"
              >
                <div className="text-sm font-medium text-yellow-900">🖼️ View Image on IPFS</div>
                <div className="text-xs text-yellow-700 font-mono truncate mt-1">
                  {nft.imageIpfs}
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t px-6 py-4">
          <button
            onClick={onClose}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg transition font-medium"
          >
            關閉
          </button>
        </div>
      </div>
    </div>
  )
}
