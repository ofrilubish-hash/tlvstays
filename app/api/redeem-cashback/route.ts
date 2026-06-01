import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import {
  validateRedemptionAmount,
  createRedemptionRequest,
  getCashbackBalance,
  canRedeemCashback,
} from '@/lib/cashback'

export async function POST(request: NextRequest) {
  try {
    const { userId, amount, woltCode } = await request.json()

    // Validate input
    if (!userId || !amount || !woltCode) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Get user's current balance and lock status
    const balanceData = await getCashbackBalance(userId)
    const isLocked = !canRedeemCashback(balanceData.cashback_locked_until)

    // Validate redemption amount
    const validation = validateRedemptionAmount(
      amount,
      balanceData.cashback_balance,
      isLocked
    )

    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      )
    }

    // Create redemption request
    const redemption = await createRedemptionRequest(userId, amount, woltCode)

    return NextResponse.json(
      {
        success: true,
        redemption,
        message: `Cashback redemption of ₪${amount} initiated. Gift card code: ${woltCode}`,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Redemption error:', error)
    return NextResponse.json(
      { error: 'Failed to process redemption' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'userId required' },
        { status: 400 }
      )
    }

    // Get redemption history
    const { data, error } = await supabase
      .from('cashback_redemptions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    return NextResponse.json({ redemptions: data }, { status: 200 })
  } catch (error) {
    console.error('Get redemptions error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch redemptions' },
      { status: 500 }
    )
  }
}
