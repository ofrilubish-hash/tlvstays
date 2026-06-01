# TLV Stays - Airbnb-Like Property Rental with Cashback Rewards

A modern short-term rental platform for Tel Aviv with an integrated 5% cashback rewards system that guests can redeem as Wolt gift cards.

## Features

### 🏠 Property Management
- List properties with detailed information
- Manage availability calendar
- Track bookings and payments
- Host dashboard (coming soon)

### 💰 Cashback Rewards System
- **Automatic 5% cashback** on all booking payments
- **Wallet balance tracking** for each guest
- **30-day lock period** to prevent refund abuse
- **Easy redemption** to Wolt gift cards (minimum ₪25)
- **Redemption history** and status tracking

### 🔐 Security
- Authentication via Supabase Auth
- Row-level security (RLS) on all tables
- Stripe payment processing
- Email verification

## Tech Stack

- **Frontend:** Next.js 14 + React + TypeScript
- **Styling:** Tailwind CSS
- **Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth
- **Payments:** Stripe
- **Icons:** Lucide React

## Quick Start

### 1. Clone and Install

```bash
git clone <your-repo>
cd tlstays
npm install
```

### 2. Setup Supabase

1. Create a free [Supabase](https://supabase.com) project
2. Run `schema.sql` in the SQL editor
3. Run `rls-policies.sql` for security
4. Copy your API keys to `.env.local`

### 3. Configure Environment

```bash
cp .env.local.example .env.local
# Edit .env.local with your credentials
```

### 4. Run Locally

```bash
npm run dev
```

Visit `http://localhost:3000`

## Cashback System

### How Guests Earn
1. Book a property
2. Complete payment
3. Receive 5% cashback automatically
4. Balance shows on dashboard with lock indicator

### How Guests Redeem
1. Visit `/cashback` dashboard
2. View accumulated balance
3. Click "Redeem Cashback" (available after 30 days)
4. Enter amount (min ₪25)
5. Provide/receive Wolt gift card code
6. Track redemption status

### Lock Period Logic
- **Why 30 days?** Prevents refund abuse (refunds would happen within 30 days)
- **When?** Starts from booking creation date
- **Display:** Shows lock countdown on dashboard
- **After unlock:** Guest can redeem any amount ≥ ₪25

## File Structure

```
app/
├── api/
│   ├── redeem-cashback/     # Redemption API endpoint
│   └── webhooks/
│       └── payment-success/  # Payment webhook handler
├── cashback/
│   └── page.tsx             # Cashback dashboard
├── layout.tsx
└── page.tsx                 # Homepage

components/
└── CashbackWidget.tsx       # Balance display widget

lib/
├── cashback.ts              # Cashback utilities & calculations
└── supabase.ts              # Supabase client & types

schema.sql                   # Database schema
rls-policies.sql             # Security policies
DEPLOYMENT.md                # Detailed setup guide
```

## Database Schema

### profiles
- `cashback_balance` - Current accumulated balance
- `cashback_locked_until` - When cashback can be redeemed

### cashback_redemptions
- Tracks all redemption requests
- Status: pending → delivered → used
- Stores Wolt gift card codes

### bookings
- Property reservations
- Payment status tracking
- Guest and host info

## API Endpoints

### Cashback Dashboard
```
GET /cashback
```
Guest-facing dashboard with balance, history, and redemption form

### Redeem Cashback
```
POST /api/redeem-cashback
Body: { userId, amount, woltCode }
```
Process a redemption request

### Get Redemptions
```
GET /api/redeem-cashback?userId=<uuid>
```
Fetch user's redemption history

### Payment Webhook
```
POST /api/webhooks/payment-success
Body: { bookingId, guestId, totalAmount, bookingCreatedAt }
```
Triggered after successful payment to add cashback

## Configuration

### Cashback Settings
Located in `lib/cashback.ts`:
- `CASHBACK_RATE` - Set to 0.05 for 5%
- `MINIMUM_REDEMPTION` - Set to 25 for ₪25 minimum
- `LOCK_PERIOD_DAYS` - Set to 30 days

Modify these to adjust cashback mechanics.

## Development

```bash
# Development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run type checking
npx tsc --noEmit
```

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions on:
- Supabase setup
- Stripe integration
- Environment configuration
- Vercel deployment
- Testing checklist

## Testing

### Manual Test Flow
1. Create a test user in Supabase
2. Set `cashback_balance` to 500 in profiles
3. Visit `/cashback`
4. Try redeeming different amounts
5. Verify validation (minimum, maximum, lock period)
6. Check redemption history updates

### Test Cases
- [ ] View balance when balance = 0
- [ ] View balance when balance > 0
- [ ] Redeem with insufficient balance (error)
- [ ] Redeem below minimum (error)
- [ ] Redeem when locked (error)
- [ ] Successful redemption
- [ ] Redemption history appears
- [ ] Lock status updates correctly

## Future Enhancements

- [ ] Admin dashboard for managing redemptions
- [ ] Wolt API integration for automatic code generation
- [ ] Referral bonuses
- [ ] Tiered cashback (more for repeat customers)
- [ ] Birthday bonuses
- [ ] Email notifications for redemptions
- [ ] Multi-language support

## Support

For setup issues, see [DEPLOYMENT.md](./DEPLOYMENT.md) troubleshooting section.

## License

Private project for TLV Stays
