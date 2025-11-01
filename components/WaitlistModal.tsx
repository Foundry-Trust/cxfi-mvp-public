'use client'

import { useState } from 'react'

interface WaitlistModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function WaitlistModal({ isOpen, onClose }: WaitlistModalProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [interest, setInterest] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Prepare email content
    const subject = encodeURIComponent('CxFi Waitlist - 新會員申請')
    const body = encodeURIComponent(`
新的 Waitlist 申請:

姓名: ${name}
Email: ${email}
興趣: ${interest}

---
來自 CxFi 官網
    `)

    // Open mailto link
    window.location.href = `mailto:yiidtw@gmail.com?subject=${subject}&body=${body}`

    setSubmitSuccess(true)
    setIsSubmitting(false)

    // Reset and close after 2 seconds
    setTimeout(() => {
      setName('')
      setEmail('')
      setInterest('')
      setSubmitSuccess(false)
      onClose()
    }, 2000)
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-dark-900 mb-2">加入 Waitlist</h2>
          <p className="text-dark-600 text-sm">
            搶先體驗碳權 NFT，我們會在開放時第一時間通知你
          </p>
        </div>

        {submitSuccess ? (
          <div className="text-center py-8">
            <div className="text-6xl mb-4">✅</div>
            <p className="text-lg font-semibold text-green-600">已發送申請！</p>
            <p className="text-sm text-dark-600 mt-2">感謝你的興趣，我們會盡快與你聯繫</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-dark-700 mb-1.5">
                姓名 *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 border border-dark-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
                placeholder="請輸入你的姓名"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-dark-700 mb-1.5">
                Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 border border-dark-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
                placeholder="your@email.com"
              />
            </div>

            {/* Interest */}
            <div>
              <label className="block text-sm font-medium text-dark-700 mb-1.5">
                我想要 offset... (選填)
              </label>
              <textarea
                value={interest}
                onChange={(e) => setInterest(e.target.value)}
                className="w-full px-4 py-2.5 border border-dark-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition resize-none"
                placeholder="例如：我的公司活動、出差飛機票、日常生活碳足跡..."
                rows={3}
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2.5 border border-dark-300 text-dark-700 rounded-lg hover:bg-dark-50 transition font-medium"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:shadow-lg hover:shadow-primary-500/50 transition font-medium disabled:opacity-50"
              >
                {isSubmitting ? '發送中...' : '提交申請'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
