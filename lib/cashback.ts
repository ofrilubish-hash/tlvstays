import { supabase } from './supabase'

const CASHBACK_RATE = 0.05 // 5%
const MINIMUM_REDEMPTION = 25 // ₪25
const LOCK_PERIOD_DAYS = 30 // Days after booking before cashback can be redeemed

/**
 * Calculate 5% cashback from a booking amount
 */
export const calculateCashback = (amount: number): number => {
  return Math.round(amount * CASHBACK_RATE * 100) / 100
}

/**
 * Add cashback to user's balance after successful payment
 */
export const addCashbackToUser = async (
  userId: string,
  bookingAmount: number,
  bookingCreatedAt: string
) => {
  const cashbackAmount = calculateCashback(bookingAmount)
  const lockedUntil = new Date(bookingCreatedAt)
  lockedUntil.setDate(lockedUntil.getDate() + LOCK_PERIOD_DAYS)

  const { data, error } = await supabase
    .from('profiles')
    .update({
      cashback_balance: supabase.rpc('increment_cashback', {
        user_id: userId,
        amount: cashbackAmount,
      }),
      cashback_locked_until: lockedUntil.toISOString(),
    })
    .eq('id', userId)
    .select()

  if (error) {
    console.error('Error adding cashback:', error)
    throw error
  }

  return data
}

/**
 * Get user's cashback balance
 */
export const getCashbackBalance = async (userId: string) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('cashback_balance, cashback_locked_until')
    .eq('id', userId)
    .single()

  if (error) {
    console.error('Error getting cashback balance:', error)
    throw error
  }

  return data
}

/**
 * Check if user can redeem cashback (not in lock period)
 */
export const canRedeemCashback = (lockedUntil: string | null): boolean => {
  if (!lockedUntil) return true
  return new Date() > new Date(lockedUntil)
}

/**
 * Validate redemption amount
 */
export const validateRedemptionAmount = (
  amount: number,
  balance: number,
  isLocked: boolean
): { valid: boolean; error?: string } => {
  if (isLocked) {
    return { valid: false, error: 'Cashback is locked. Must wait 30 days after booking.' }
  }

  if (amount < MINIMUM_REDEMPTION) {
    return { valid: false, error: `Minimum redemption is ₪${MINIMUM_REDEMPTION}` }
  }

  if (amount > balance) {
    return { valid: false, error: 'Insufficient cashback balance' }
  }

  return { valid: true }
}

/**
 * Create a cashback redemption request
 */
export const createRedemptionRequest = async (
  userId: string,
  amount: number,
  woltCode: string
) => {
  const { data, error } = await supabase
    .from('cashback_redemptions')
    .insert({
      user_id: userId,
      amount,
      wolt_gift_card_code: woltCode,
      status: 'pending',
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating redemption request:', error)
    throw error
  }

  // Deduct from balance
  const { error: updateError } = await supabase
    .from('profiles')
    .update({
      cashback_balance: supabase.rpc('decrement_cashback', {
        user_id: userId,
        amount,
      }),
    })
    .eq('id', userId)

  if (updateError) {
    console.error('Error updating balance:', updateError)
    throw updateError
  }

  return data
}

/**
 * Get redemption history for a user
 */
export const getRedemptionHistory = async (userId: string) => {
  const { data, error } = await supabase
    .from('cashback_redemptions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error getting redemption history:', error)
    throw error
  }

  return data
}

/**
 * Mark redemption as delivered
 */
export const markRedemptionAsDelivered = async (redemptionId: string) => {
  const { data, error } = await supabase
    .from('cashback_redemptions')
    .update({
      status: 'delivered',
      delivered_at: new Date().toISOString(),
    })
    .eq('id', redemptionId)
    .select()
    .single()

  if (error) {
    console.error('Error marking as delivered:', error)
    throw error
  }

  return data
}

export const CASHBACK_CONFIG = {
  RATE: CASHBACK_RATE,
  MINIMUM_REDEMPTION,
  LOCK_PERIOD_DAYS,
}
