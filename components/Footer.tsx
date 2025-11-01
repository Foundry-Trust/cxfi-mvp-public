import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-gradient-to-br from-dark-900 to-dark-800 text-white border-t border-dark-700 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <span className="text-2xl">🌍</span>
              <span className="text-xl font-bold gradient-text">CxFi</span>
            </div>
            <p className="text-dark-300 text-sm leading-relaxed">
              Making carbon offsetting transparent and accessible through blockchain technology.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 bg-dark-800 rounded-full border border-dark-700">
              <span className="text-xs text-dark-400">Built for RWA Hackathon 2025 - 國泰金控賽道</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/registry" className="text-dark-300 hover:text-primary-400 transition-colors inline-flex items-center group">
                  <span className="group-hover:translate-x-1 transition-transform">NFT Registry</span>
                </Link>
              </li>
              <li>
                <Link href="/inventory" className="text-dark-300 hover:text-primary-400 transition-colors inline-flex items-center group">
                  <span className="group-hover:translate-x-1 transition-transform">My Inventory</span>
                </Link>
              </li>
              <li>
                <Link href="/calculator" className="text-dark-300 hover:text-primary-400 transition-colors inline-flex items-center group">
                  <span className="group-hover:translate-x-1 transition-transform">Carbon Calculator</span>
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-dark-300 hover:text-primary-400 transition-colors inline-flex items-center group">
                  <span className="group-hover:translate-x-1 transition-transform">Admin Dashboard</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="font-semibold text-white mb-4">Resources</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="https://cdm.unfccc.int/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-dark-300 hover:text-accent-400 transition-colors inline-flex items-center group"
                >
                  <span className="group-hover:translate-x-1 transition-transform">UN CDM Platform</span>
                </a>
              </li>
              <li>
                <a
                  href="https://explorer.solana.com/?cluster=devnet"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-dark-300 hover:text-primary-400 transition-colors inline-flex items-center group"
                >
                  <span className="group-hover:translate-x-1 transition-transform">Solana Explorer</span>
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Foundry-Trust/cxfi-mvp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-dark-300 hover:text-primary-400 transition-colors inline-flex items-center group"
                >
                  <span className="group-hover:translate-x-1 transition-transform">GitHub</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-dark-700 mt-8 pt-8 text-center text-sm text-dark-400">
          <p>© 2025 CxFi. Built for a sustainable future.</p>
        </div>
      </div>
    </footer>
  )
}
