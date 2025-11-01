'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useAuth } from '@/components/auth/AuthProvider'

const ADMIN_EMAILS = ['yiidtw@gmail.com', 'sean.yuhsuan.chou@gmail.com']

export default function Header() {
  const { user, loading, signInWithGoogle, signOut } = useAuth()
  const isAdmin = user?.email ? ADMIN_EMAILS.includes(user.email) : false

  return (
    <header className="sticky top-0 z-50 glass-effect border-b border-dark-100/50 shadow-sm">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center group">
            <Image
              src="/cxfi_banner.avif"
              alt="CxFi"
              width={160}
              height={40}
              className="h-10 w-auto group-hover:scale-105 transition-transform"
            />
          </Link>

          {/* Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            <Link href="/registry" className="px-4 py-2 text-dark-700 hover:text-primary-600 rounded-lg hover:bg-white/60 transition-all font-medium">
              Registry
            </Link>
            <Link href="/inventory" className="px-4 py-2 text-dark-700 hover:text-primary-600 rounded-lg hover:bg-white/60 transition-all font-medium">
              Inventory
            </Link>
            <Link href="/calculator" className="px-4 py-2 text-dark-700 hover:text-primary-600 rounded-lg hover:bg-white/60 transition-all font-medium">
              Calculator
            </Link>
            {isAdmin && (
              <Link href="/admin" className="px-4 py-2 text-dark-700 hover:text-primary-600 rounded-lg hover:bg-white/60 transition-all font-medium">
                Admin
              </Link>
            )}
          </div>

          {/* Auth Button */}
          <div className="flex items-center space-x-3">
            {loading && (
              <span className="text-sm text-dark-500">載入中...</span>
            )}
            {!loading && !user && (
              <button
                onClick={signInWithGoogle}
                className="bg-gradient-to-r from-primary-600 to-primary-700 text-white px-5 py-2.5 rounded-lg hover:shadow-lg hover:shadow-primary-500/30 transition-all duration-300 font-medium hover:scale-105"
              >
                Sign In
              </button>
            )}
            {!loading && user && (
              <>
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-sm font-semibold text-dark-900">{user.user_metadata.full_name || user.email}</span>
                  <span className="text-xs text-dark-500">{user.email}</span>
                </div>
                <button
                  onClick={signOut}
                  className="border border-dark-300 px-4 py-2 rounded-lg text-sm hover:bg-white/80 transition-all font-medium"
                >
                  Sign out
                </button>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  )
}
