# TLV Stays - Deployment & Setup Guide

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account (free tier OK)
- Stripe account (optional, for payments)

### 1. Local Development Setup

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.local.example .env.local

# Add your credentials to .env.local
# NEXT_PUBLIC_SUPABASE_URL=
# NEXT_PUBLIC_SUPABASE_ANON_KEY=
# SUPABASE_SERVICE_ROLE_KEY=
# NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
# STRIPE_SECRET_KEY=
# STRIPE_WEBHOOK_SECRET=

# Run development server
npm run dev
```

Visit `http://localhost:3000`

### 2. Supabase Setup

1. **Create a new Supabase project**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Note your Project URL and API keys

2. **Run the schema**
   - Go to SQL Editor in Supabase dashboard
   - Copy contents of `schema.sql`
   - Run the SQL to create all tables

3. **Apply RLS Policies**
   - Go to SQL Editor
   - Copy contents of `rls-policies.sql`
   - Run the SQL

4. **Create RPC Functions** (for atomic cashback operations)
   ```sql
   -- Create function to increment cashback safely
   CREATE OR REPLACE FUNCTION increment_cashback(
     user_id UUID,
     amount DECIMAL
   ) RETURNS DECIMAL AS $$
   DECLARE
     new_balance DECIMAL;
   BEGIN
     UPDATE profiles
     SET cashback_balance = cashback_balance + amount
     WHERE id = user_id
     RETURNING cashback_balance INTO new_balance;
     RETURN new_balance;
   END;
   $$ LANGUAGE plpgsql SECURITY DEFINER;

   -- Create function to decrement cashback safely
   CREATE OR REPLACE FUNCTION decrement_cashback(
     user_id UUID,
     amount DECIMAL
   ) RETURNS DECIMAL AS $$
   DECLARE
     new_balance DECIMAL;
   BEGIN
     UPDATE profiles
     SET cashback_balance = cashback_balance - amount
     WHERE id = user_id
     RETURNING cashback_balance INTO new_balance;
     RETURN new_balance;
   END;
   $$ LANGUAGE plpgsql SECURITY DEFINER;
   ```

5. **Get your API keys**
   - Project Settings → API
   - Copy `Project URL`
   - Copy `anon public key`
   - Copy `service_role key` (keep secret!)

### 3. Cashback System Overview

#### How It Works
1. Guest books a property → payment processed via Stripe
2. Payment webhook triggers `/api/webhooks/payment-success`
3. System calculates 5% cashback
4. Cashback added to guest's balance with 30-day lock
5. After 30 days, guest can redeem at `/cashback`
6. Guest converts balance to Wolt gift card codes

#### Key Features
- **5% cashback** on all booking payments
- **₪25 minimum** redemption threshold
- **30-day lock period** after booking (prevents refund abuse)
- **Manual Wolt code handling** (you provide codes to users)
- **Redemption history tracking**

### 4. Database Schema

**Key Tables:**
- `profiles` - User accounts with `cashback_balance` & `cashback_locked_until`
- `bookings` - Property reservations
- `payments` - Payment records
- `cashback_redemptions` - Redemption requests with status tracking

### 5. API Endpoints

#### GET `/cashback`
Guest dashboard - view balance, history, redeem

#### POST `/api/redeem-cashback`
Process redemption request
```json
{
  "userId": "uuid",
  "amount": 50,
  "woltCode": "WOLT_ABC123"
}
```

#### GET `/api/redeem-cashback?userId=uuid`
Get user's redemption history

#### POST `/api/webhooks/payment-success`
Triggered after successful Stripe payment
```json
{
  "bookingId": "uuid",
  "guestId": "uuid",
  "totalAmount": 500,
  "bookingCreatedAt": "2024-05-31T10:00:00Z"
}
```

### 6. Integration Points

#### Stripe Integration
Connect your booking form to Stripe and trigger the payment webhook:
```typescript
// After successful Stripe payment
await fetch('/api/webhooks/payment-success', {
  method: 'POST',
  body: JSON.stringify({
    bookingId,
    guestId,
    totalAmount,
    bookingCreatedAt,
  }),
})
```

#### Manual Testing
For testing without Stripe:
```bash
# In browser console or Postman
curl -X POST http://localhost:3000/api/webhooks/payment-success \
  -H "Content-Type: application/json" \
  -d '{
    "bookingId": "test-id",
    "guestId": "your-user-id",
    "totalAmount": 500,
    "bookingCreatedAt": "2024-05-31T10:00:00Z"
  }'
```

### 7. Deployment (Vercel)

```bash
# Push to GitHub
git add .
git commit -m "Initial TLV Stays with cashback"
git push origin main

# Deploy to Vercel
# 1. Go to vercel.com
# 2. Import project from GitHub
# 3. Add environment variables
# 4. Deploy
```

### 8. Wolt Gift Card Management

**Current Setup:** Manual Wolt code handling

**To Automate (Future):**
- Get Wolt API access
- Create integration in `/lib/wolt.ts`
- Modify `app/api/redeem-cashback/route.ts` to generate codes automatically

### 9. Testing Checklist

- [ ] Supabase connection working
- [ ] Can view `/cashback` page
- [ ] Create test user with ₪500 balance
- [ ] Test redemption with valid amount
- [ ] Test error cases (insufficient balance, below minimum)
- [ ] Verify 30-day lock works
- [ ] Check redemption history displays correctly

### 10. Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=your-project-url.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

## File Structure

```
/app
  /api
    /redeem-cashback
      route.ts           # Redemption API
    /webhooks
      /payment-success
        route.ts         # Payment webhook
  /cashback
    page.tsx             # Cashback dashboard
  layout.tsx
  page.tsx               # Homepage
/components
  CashbackWidget.tsx     # Balance widget
/lib
  cashback.ts            # Cashback utilities
  supabase.ts            # Supabase client
schema.sql               # Database schema
rls-policies.sql         # Row-level security
.env.local.example       # Environment template
```

## Troubleshooting

### "Cannot find user" error
- Ensure user profile exists in `profiles` table
- Check user UUID matches auth.users ID

### "Insufficient balance" on redemption
- Verify balance calculation: 5% of booking amount
- Check `cashback_balance` in database

### "Cashback is locked" error
- Check `cashback_locked_until` timestamp
- 30-day lock period starts from booking creation

### Supabase connection failing
- Verify environment variables are set
- Check network connectivity
- Ensure Supabase project is active

## Next Steps

1. Set up Supabase project
2. Configure environment variables
3. Run database schema
4. Test cashback flow locally
5. Set up Stripe integration (optional)
6. Deploy to production
7. Monitor analytics & redemption rates
