import { CashbackWidget } from '@/components/CashbackWidget'
import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">TLV Stays</h1>
          <div className="flex items-center gap-4">
            <CashbackWidget />
            <Link
              href="/cashback"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Cashback
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 py-16 text-center">
        <h2 className="text-5xl font-bold text-gray-900 mb-4">
          Welcome to TLV Stays
        </h2>
        <p className="text-xl text-gray-600 mb-8">
          Unique properties in Tel Aviv with exclusive cashback rewards
        </p>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-4xl mb-4">🏠</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Quality Properties
            </h3>
            <p className="text-gray-600">
              Handpicked apartments and homes in Tel Aviv
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-4xl mb-4">💰</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              5% Cashback
            </h3>
            <p className="text-gray-600">
              Earn cashback on every booking and redeem for Wolt gift cards
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-4xl mb-4">🎁</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Easy Rewards
            </h3>
            <p className="text-gray-600">
              Accumulate and redeem cashback in just a few clicks
            </p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg shadow-lg p-12 text-white">
          <h3 className="text-3xl font-bold mb-4">Get Started Today</h3>
          <p className="text-lg mb-6">
            Book your next stay and start earning cashback instantly
          </p>
          <button className="bg-white text-blue-600 px-8 py-3 rounded-lg font-bold hover:bg-gray-100 transition-colors">
            Browse Properties
          </button>
        </div>
      </section>

      {/* Cashback Info */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
          How Cashback Works
        </h2>

        <div className="space-y-6">
          <div className="flex gap-6 items-start">
            <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
              1
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Book a Property</h3>
              <p className="text-gray-600">
                Choose any property and complete your booking payment
              </p>
            </div>
          </div>

          <div className="flex gap-6 items-start">
            <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
              2
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Earn 5% Cashback</h3>
              <p className="text-gray-600">
                Automatically receive 5% of your booking amount as cashback credit
              </p>
            </div>
          </div>

          <div className="flex gap-6 items-start">
            <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
              3
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Wait 30 Days</h3>
              <p className="text-gray-600">
                After your stay is complete, cashback unlocks in 30 days for redemption
              </p>
            </div>
          </div>

          <div className="flex gap-6 items-start">
            <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
              4
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Redeem for Wolt</h3>
              <p className="text-gray-600">
                Convert your cashback to Wolt gift cards (minimum ₪25) and enjoy your rewards
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 mt-16 py-8">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p>&copy; 2024 TLV Stays. All rights reserved.</p>
        </div>
      </footer>
    </main>
  )
}
