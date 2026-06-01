import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { calculateCashback } from '@/lib/cashback'

export async function POST(request: NextRequest) {
  try {
    const { bookingId, guestId, totalAmount, bookingCreatedAt } = await request.json()

    // Validate input
    if (!bookingId || !guestId || !totalAmount) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Calculate cashback
    const cashbackAmount = calculateCashback(totalAmount)

    // Calculate lock period (30 days from booking creation)
    const lockedUntil = new Date(bookingCreatedAt)
    lockedUntil.setDate(lockedUntil.getDate() + 30)

    // Update user's cashback balance
    const { data: currentProfile } = await supabase
      .from('profiles')
      .select('cashback_balance')
      .eq('id', guestId)
      .single()

    if (!currentProfile) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const newBalance = currentProfile.cashback_balance + cashbackAmount

    const { data, error } = await supabase
      .from('profiles')
      .update({
        cashback_balance: newBalance,
        cashback_locked_until: lockedUntil.toISOString(),
      })
      .eq('id', guestId)
      .select()
      .single()

    if (error) {
      console.error('Error updating cashback:', error)
      throw error
    }

    // Update booking payment status
    await supabase
      .from('bookings')
      .update({ payment_status: 'paid' })
      .eq('id', bookingId)

    return NextResponse.json(
      {
        success: true,
        cashbackAdded: cashbackAmount,
        newBalance,
        lockedUntil: lockedUntil.toISOString(),
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Payment webhook error:', error)
    return NextResponse.json(
      { error: 'Failed to process payment' },
      { status: 500 }
    )
  }
}
