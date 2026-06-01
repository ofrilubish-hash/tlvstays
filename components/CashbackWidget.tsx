'use client'

import { useEffect, useState } from 'react'
import { Wallet } from 'lucide-react'
import Link from 'next/link'
import { getCashbackBalance } from '@/lib/cashback'

export function CashbackWidget() {
  const [balance, setBalance] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    const fetchUserId = async () => {
      // Get current user ID from auth context
      // This would be connected to your auth provider
      const storedUserId = localStorage.getItem('userId')
      setUserId(storedUserId)
    }

    fetchUserId()
  }, [])

  useEffect(() => {
    if (!userId) return

    const fetchBalance = async () => {
      try {
        const data = await getCashbackBalance(userId)
        setBalance(data.cashback_balance)
      } catch (error) {
        console.error('Failed to fetch cashback balance:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchBalance()
  }, [userId])

  if (loading || balance === null) {
    return null
  }

  return (
    <Link href="/cashback">
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors">
        <Wallet className="w-4 h-4 text-blue-600" />
        <div className="text-sm font-semibold text-blue-900">
          ₪{balance.toFixed(2)}
        </div>
      </div>
    </Link>
  )
}
