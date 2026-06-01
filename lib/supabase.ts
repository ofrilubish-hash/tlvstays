import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export const getSupabaseClient = () => {
  return supabase
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string | null
          full_name: string | null
          avatar_url: string | null
          role: 'guest' | 'host' | 'admin'
          phone: string | null
          whatsapp: string | null
          bio: string | null
          language: string
          stripe_customer_id: string | null
          stripe_account_id: string | null
          email_verified: boolean
          id_verified: boolean
          is_blocked: boolean
          cashback_balance: number
          cashback_locked_until: string | null
          created_at: string
          updated_at: string
        }
      }
      bookings: {
        Row: {
          id: string
          property_id: string
          guest_id: string
          check_in_date: string
          check_out_date: string
          number_of_guests: number | null
          total_amount: number
          platform_fee: number | null
          host_payout: number | null
          status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected'
          stripe_payment_intent_id: string | null
          payment_status: 'pending' | 'paid' | 'failed' | 'refunded'
          notes: string | null
          created_at: string
          updated_at: string
        }
      }
      cashback_redemptions: {
        Row: {
          id: string
          user_id: string
          amount: number
          wolt_gift_card_code: string | null
          status: 'pending' | 'delivered' | 'used'
          created_at: string
          delivered_at: string | null
          used_at: string | null
        }
      }
    }
  }
}
