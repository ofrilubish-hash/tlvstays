'use client'

import { useEffect, useState } from 'react'
import { ArrowUp, Gift, History } from 'lucide-react'
import { getCashbackBalance, canRedeemCashback, CASHBACK_CONFIG } from '@/lib/cashback'
import { supabase } from '@/lib/supabase'

interface Redemption {
  id: string
  amount: number
  wolt_gift_card_code: string | null
  status: 'pending' | 'delivered' | 'used'
  created_at: string
  delivered_at: string | null
}

export default function CashbackPage() {
  const [balance, setBalance] = useState<number>(0)
  const [lockedUntil, setLockedUntil] = useState<string | null>(null)
  const [isLocked, setIsLocked] = useState(false)
  const [redemptions, setRedemptions] = useState<Redemption[]>([])
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  const [showRedemptionForm, setShowRedemptionForm] = useState(false)
  const [redemptionAmount, setRedemptionAmount] = useState<string>('')
  const [woltCode, setWoltCode] = useState<string>('')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    // Get current user (this would be from your auth context in real app)
    const storedUserId = localStorage.getItem('userId')
    setUserId(storedUserId)
  }, [])

  useEffect(() => {
    if (!userId) return

    const fetchCashbackData = async () => {
      try {
        const balanceData = await getCashbackBalance(userId)
        setBalance(balanceData.cashback_balance)
        setLockedUntil(balanceData.cashback_locked_until)
        setIsLocked(!canRedeemCashback(balanceData.cashback_locked_until))

        const { data: redemptionsData } = await supabase
          .from('cashback_redemptions')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })

        if (redemptionsData) {
          setRedemptions(redemptionsData)
        }
      } catch (error) {
        console.error('Error fetching cashback data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCashbackData()
  }, [userId])

  const handleRedemption = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setMessage(null)

    try {
      const amount = parseFloat(redemptionAmount)

      if (isNaN(amount) || amount < CASHBACK_CONFIG.MINIMUM_REDEMPTION) {
        setMessage({
          type: 'error',
          text: `Minimum redemption is ₪${CASHBACK_CONFIG.MINIMUM_REDEMPTION}`,
        })
        return
      }

      if (amount > balance) {
        setMessage({ type: 'error', text: 'Insufficient balance' })
        return
      }

      if (isLocked) {
        setMessage({
          type: 'error',
          text: `Cashback is locked until ${new Date(lockedUntil!).toLocaleDateString('he-IL')}`,
        })
        return
      }

      const response = await fetch('/api/redeem-cashback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          amount,
          woltCode: woltCode || `WOLT_${Date.now()}`,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        setMessage({ type: 'error', text: error.error })
        return
      }

      setMessage({
        type: 'success',
        text: `Redeemed ₪${amount}! Wolt code: ${woltCode || 'Check your email'}`,
      })

      setRedemptionAmount('')
      setWoltCode('')
      setShowRedemptionForm(false)

      // Refresh data
      const balanceData = await getCashbackBalance(userId)
      setBalance(balanceData.cashback_balance)
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to process redemption' })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-gray-600">Loading cashback info...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Balance Card */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Cashback Balance</h1>
            <Gift className="w-8 h-8 text-blue-600" />
          </div>

          <div className="text-6xl font-bold text-blue-600 mb-2">₪{balance.toFixed(2)}</div>

          {isLocked ? (
            <p className="text-red-600 text-sm mb-4">
              🔒 Cashback locked until {new Date(lockedUntil!).toLocaleDateString('he-IL')}
            </p>
          ) : (
            <p className="text-green-600 text-sm mb-4">✓ Ready to redeem</p>
          )}

          <button
            onClick={() => setShowRedemptionForm(!showRedemptionForm)}
            disabled={balance < CASHBACK_CONFIG.MINIMUM_REDEMPTION || isLocked}
            className={`w-full py-3 px-4 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors ${
              balance >= CASHBACK_CONFIG.MINIMUM_REDEMPTION && !isLocked
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <ArrowUp className="w-5 h-5" />
            Redeem Cashback
          </button>
        </div>

        {/* Redemption Form */}
        {showRedemptionForm && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Redeem Cashback</h2>

            <form onSubmit={handleRedemption} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount (₪)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min={CASHBACK_CONFIG.MINIMUM_REDEMPTION}
                  max={balance}
                  value={redemptionAmount}
                  onChange={(e) => setRedemptionAmount(e.target.value)}
                  placeholder={`Minimum: ₪${CASHBACK_CONFIG.MINIMUM_REDEMPTION}`}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Wolt Gift Card Code
                </label>
                <input
                  type="text"
                  value={woltCode}
                  onChange={(e) => setWoltCode(e.target.value)}
                  placeholder="Enter Wolt code (or we'll generate one)"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {message && (
                <div
                  className={`p-4 rounded-lg ${
                    message.type === 'success'
                      ? 'bg-green-50 text-green-800'
                      : 'bg-red-50 text-red-800'
                  }`}
                >
                  {message.text}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-2 px-4 rounded-lg font-semibold"
                >
                  {submitting ? 'Processing...' : 'Confirm Redemption'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowRedemptionForm(false)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-900 py-2 px-4 rounded-lg font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Redemption History */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <History className="w-6 h-6 text-gray-600" />
            <h2 className="text-xl font-bold text-gray-900">Redemption History</h2>
          </div>

          {redemptions.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No redemptions yet</p>
          ) : (
            <div className="space-y-3">
              {redemptions.map((redemption) => (
                <div key={redemption.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-gray-900">₪{redemption.amount.toFixed(2)}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(redemption.created_at).toLocaleDateString('he-IL')}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        redemption.status === 'delivered'
                          ? 'bg-green-100 text-green-800'
                          : redemption.status === 'used'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {redemption.status}
                    </span>
                  </div>
                  {redemption.wolt_gift_card_code && (
                    <p className="text-sm text-gray-600 mt-2">
                      Code: <span className="font-mono bg-gray-100 px-2 py-1 rounded">{redemption.wolt_gift_card_code}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
