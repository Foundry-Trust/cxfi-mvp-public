'use client'

import { useState } from 'react'
import Card, { CardHeader } from '@/components/Card'

export default function AdminPage() {
  const [formData, setFormData] = useState({
    unCertificateId: '',
    projectName: '',
    totalTonnes: '',
    vintage: '',
    country: '',
    projectType: '',
    unitPrice: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Submit CDM purchase:', formData)
    // TODO: Integrate with API
    alert('碳權儲備已提交（功能開發中）')
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">管理後台</h1>
        <p className="text-gray-600">管理碳權儲備和 NFT 鑄造</p>
      </div>

      {/* Stats Overview */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card>
          <div className="text-sm text-gray-600 mb-1">總儲備量</div>
          <div className="text-2xl font-bold text-primary-600">100.0 t</div>
        </Card>
        <Card>
          <div className="text-sm text-gray-600 mb-1">可用儲備</div>
          <div className="text-2xl font-bold text-primary-600">85.5 t</div>
        </Card>
        <Card>
          <div className="text-sm text-gray-600 mb-1">已鑄造 NFT</div>
          <div className="text-2xl font-bold">12</div>
        </Card>
        <Card>
          <div className="text-sm text-gray-600 mb-1">已抵換</div>
          <div className="text-2xl font-bold">14.5 t</div>
        </Card>
      </div>

      {/* Add New Reserve */}
      <Card className="mb-8">
        <CardHeader
          title="新增碳權儲備"
          subtitle="手動輸入從 UN CDM 平台採購的碳權資訊"
        />
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                UN Certificate ID *
              </label>
              <input
                type="text"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="CDM-12345-2024"
                value={formData.unCertificateId}
                onChange={(e) =>
                  setFormData({ ...formData, unCertificateId: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                專案名稱 *
              </label>
              <input
                type="text"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Solar Farm Kenya"
                value={formData.projectName}
                onChange={(e) =>
                  setFormData({ ...formData, projectName: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                總噸數 *
              </label>
              <input
                type="number"
                step="0.01"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="100.00"
                value={formData.totalTonnes}
                onChange={(e) =>
                  setFormData({ ...formData, totalTonnes: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Vintage (年份) *
              </label>
              <input
                type="number"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="2024"
                value={formData.vintage}
                onChange={(e) =>
                  setFormData({ ...formData, vintage: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                國家 *
              </label>
              <input
                type="text"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Kenya"
                value={formData.country}
                onChange={(e) =>
                  setFormData({ ...formData, country: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                專案類型 *
              </label>
              <select
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                value={formData.projectType}
                onChange={(e) =>
                  setFormData({ ...formData, projectType: e.target.value })
                }
              >
                <option value="">選擇類型</option>
                <option value="renewable_energy">再生能源</option>
                <option value="forestry">造林/森林保護</option>
                <option value="energy_efficiency">節能</option>
                <option value="methane_capture">甲烷捕集</option>
                <option value="other">其他</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                單價 (USD/t)
              </label>
              <input
                type="number"
                step="0.01"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="15.00"
                value={formData.unitPrice}
                onChange={(e) =>
                  setFormData({ ...formData, unitPrice: e.target.value })
                }
              />
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="button"
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
            >
              提交儲備
            </button>
          </div>
        </form>
      </Card>

      {/* Recent Reserves */}
      <Card>
        <CardHeader title="最近的碳權儲備" subtitle="查看已錄入的碳權" />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Certificate ID
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  專案名稱
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  總噸數
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  可用量
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  狀態
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-mono">CDM-TEST-001</td>
                <td className="px-4 py-3 text-sm">Solar Farm Kenya</td>
                <td className="px-4 py-3 text-sm">100.0 t</td>
                <td className="px-4 py-3 text-sm">85.5 t</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                    可用
                  </span>
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-mono">CDM-TEST-002</td>
                <td className="px-4 py-3 text-sm">Wind Power India</td>
                <td className="px-4 py-3 text-sm">50.0 t</td>
                <td className="px-4 py-3 text-sm">50.0 t</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                    可用
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
