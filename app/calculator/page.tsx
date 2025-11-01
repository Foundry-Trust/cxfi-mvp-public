'use client'

import { useState } from 'react'
import Link from 'next/link'
import Card, { CardHeader } from '@/components/Card'

export default function CalculatorPage() {
  const [formData, setFormData] = useState({
    // Transportation
    carKm: '',
    flightHours: '',
    publicTransportKm: '',
    // Energy
    electricity: '',
    naturalGas: '',
    // Lifestyle
    meatMeals: '',
    dairyMeals: '',
    // Waste
    wasteKg: '',
  })

  const [result, setResult] = useState<number | null>(null)

  const calculateFootprint = () => {
    // Simple calculation (rough estimates)
    const carEmissions = parseFloat(formData.carKm || '0') * 0.12 // kg CO2 per km
    const flightEmissions = parseFloat(formData.flightHours || '0') * 90 // kg CO2 per hour
    const publicTransportEmissions = parseFloat(formData.publicTransportKm || '0') * 0.04
    const electricityEmissions = parseFloat(formData.electricity || '0') * 0.5 // kg CO2 per kWh
    const naturalGasEmissions = parseFloat(formData.naturalGas || '0') * 2.0
    const meatEmissions = parseFloat(formData.meatMeals || '0') * 3.3 // kg CO2 per meal
    const dairyEmissions = parseFloat(formData.dairyMeals || '0') * 1.7
    const wasteEmissions = parseFloat(formData.wasteKg || '0') * 0.5

    const totalKg =
      carEmissions +
      flightEmissions +
      publicTransportEmissions +
      electricityEmissions +
      naturalGasEmissions +
      meatEmissions +
      dairyEmissions +
      wasteEmissions

    const totalTonnes = totalKg / 1000
    setResult(totalTonnes)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    calculateFootprint()
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold mb-2">碳足跡計算器</h1>
        <p className="text-gray-600">計算你的每月碳排放量</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Transportation */}
        <Card>
          <CardHeader title="🚗 交通運輸" subtitle="每月平均" />
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                開車 (公里/月)
              </label>
              <input
                type="number"
                step="0.1"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                placeholder="500"
                value={formData.carKm}
                onChange={(e) => setFormData({ ...formData, carKm: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                搭飛機 (小時/月)
              </label>
              <input
                type="number"
                step="0.1"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                placeholder="2"
                value={formData.flightHours}
                onChange={(e) => setFormData({ ...formData, flightHours: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                大眾運輸 (公里/月)
              </label>
              <input
                type="number"
                step="0.1"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                placeholder="200"
                value={formData.publicTransportKm}
                onChange={(e) =>
                  setFormData({ ...formData, publicTransportKm: e.target.value })
                }
              />
            </div>
          </div>
        </Card>

        {/* Energy */}
        <Card>
          <CardHeader title="⚡ 能源使用" subtitle="每月平均" />
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                用電量 (kWh/月)
              </label>
              <input
                type="number"
                step="0.1"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                placeholder="300"
                value={formData.electricity}
                onChange={(e) => setFormData({ ...formData, electricity: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                天然氣 (m³/月)
              </label>
              <input
                type="number"
                step="0.1"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                placeholder="50"
                value={formData.naturalGas}
                onChange={(e) => setFormData({ ...formData, naturalGas: e.target.value })}
              />
            </div>
          </div>
        </Card>

        {/* Lifestyle */}
        <Card>
          <CardHeader title="🍽️ 飲食習慣" subtitle="每週平均餐數" />
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                肉類餐數 (餐/週)
              </label>
              <input
                type="number"
                step="1"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                placeholder="7"
                value={formData.meatMeals}
                onChange={(e) => setFormData({ ...formData, meatMeals: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                乳製品餐數 (餐/週)
              </label>
              <input
                type="number"
                step="1"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                placeholder="7"
                value={formData.dairyMeals}
                onChange={(e) => setFormData({ ...formData, dairyMeals: e.target.value })}
              />
            </div>
          </div>
        </Card>

        {/* Waste */}
        <Card>
          <CardHeader title="🗑️ 廢棄物" subtitle="每月平均" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              垃圾量 (kg/月)
            </label>
            <input
              type="number"
              step="0.1"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              placeholder="30"
              value={formData.wasteKg}
              onChange={(e) => setFormData({ ...formData, wasteKg: e.target.value })}
            />
          </div>
        </Card>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
        >
          計算碳足跡
        </button>
      </form>

      {/* Result */}
      {result !== null && (
        <Card className="mt-8 bg-primary-50 border-2 border-primary-200">
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2">你的每月碳排放量</h3>
            <div className="text-5xl font-bold text-primary-600 mb-4">
              {result.toFixed(2)} t CO₂
            </div>
            <div className="text-sm text-gray-600 mb-6">
              年碳排放: {(result * 12).toFixed(2)} t CO₂
            </div>
            <div className="bg-white rounded-lg p-4 mb-4">
              <p className="text-sm text-gray-700 mb-2">
                💡 一般台灣民眾的年碳排放約為 <strong>12 t CO₂</strong>
              </p>
              <p className="text-sm text-gray-700">
                全球平均約為 <strong>4 t CO₂</strong>，巴黎協定目標是 <strong>2 t CO₂</strong>
              </p>
            </div>
            <Link href="/registry">
              <button className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition">
                購買碳權抵換 →
              </button>
            </Link>
          </div>
        </Card>
      )}
    </div>
  )
}
