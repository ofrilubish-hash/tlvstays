# TLV Stays - Project Documentation

## Project Overview
TLV Stays is a short-term rental platform for Tel Aviv with integrated 5% cashback rewards system. Guests earn cashback on every booking and can redeem it as Wolt gift cards.

## Cashback Feature Specifications

### Core Mechanics
- **Rate:** 5% of booking total amount
- **Minimum Redemption:** ₪25
- **Lock Period:** 30 days from booking creation (prevents refund abuse)
- **Redemption Method:** Manual Wolt gift card codes (can be automated later)

### User Flow
1. Guest books property → payment processed
2. Payment webhook triggers → 5% calculated and added to balance
3. Balance shows on `/cashback` dashboard with lock countdown
4. After 30 days, guest can redeem ≥ ₪25 to Wolt gift card
5. Redemption request created → status tracked (pending → delivered → used)

### Database
- `profiles.cashback_balance` - Total accumulated balance
- `profiles.cashback_locked_until` - When balance becomes redeemable
- `cashback_redemptions` - Tracks all redemption requests with codes and status

## Key Files

### Core Logic
- `lib/cashback.ts` - Utility functions for calculations and validations
- `app/api/webhooks/payment-success/route.ts` - Handles cashback accrual after payment

### UI
- `app/cashback/page.tsx` - Guest dashboard (view balance, history, redeem)
- `components/CashbackWidget.tsx` - Balance widget for navbar/homepage

### API
- `app/api/redeem-cashback/route.ts` - POST: process redemption, GET: fetch history

### Database
- `schema.sql` - All tables including cashback fields
- `rls-policies.sql` - Security rules

## Setup Instructions

### Environment Variables Required
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
```

### Database Setup
1. Create Supabase project
2. Run `schema.sql` in SQL editor
3. Run `rls-policies.sql` for RLS
4. Create RPC functions in Supabase:
   - `increment_cashback(user_id, amount)`
   - `decrement_cashback(user_id, amount)`

### Integration Points

#### Stripe Payment Webhook
After successful payment, call:
```
POST /api/webhooks/payment-success
{
  bookingId: string,
  guestId: string,
  totalAmount: number,
  bookingCreatedAt: ISO timestamp
}
```

#### Authentication Context
Update `CashbackWidget.tsx` to get current user ID from your auth provider instead of localStorage.

## Configuration

All settings in `lib/cashback.ts`:
```typescript
const CASHBACK_RATE = 0.05 // Change to adjust %
const MINIMUM_REDEMPTION = 25 // Change minimum amount
const LOCK_PERIOD_DAYS = 30 // Change lock duration
```

## Testing

### Manual Testing
1. Create test user in Supabase
2. Update `profiles.cashback_balance = 500` manually
3. Visit `/cashback` to test UI
4. Test redemptions with different amounts
5. Check validation errors work correctly
6. Verify lock period blocks redemption

### Automated Testing
Create test files in `__tests__/` directory for:
- `cashback.test.ts` - Utility functions
- `api.test.ts` - API endpoints

## Deployment Checklist

- [ ] Supabase project created and configured
- [ ] All environment variables set
- [ ] Schema and RLS applied
- [ ] RPC functions created
- [ ] Stripe webhook configured
- [ ] Auth context connected
- [ ] Local testing completed
- [ ] Vercel deployment done
- [ ] Production tested end-to-end

## Future Enhancements

### High Priority
- [ ] Wolt API integration for auto-generating codes
- [ ] Email notifications for redemptions
- [ ] Admin panel to manage redemptions
- [ ] Transaction audit log

### Medium Priority
- [ ] Referral bonuses
- [ ] Tiered cashback for repeat customers
- [ ] Analytics dashboard
- [ ] Multi-language UI (Hebrew/English)

### Low Priority
- [ ] Birthday bonuses
- [ ] Seasonal promotions
- [ ] Partner integrations (other delivery services)

## Known Limitations

- Wolt codes generated manually (need Wolt API for automation)
- No admin interface for managing redemptions
- No email notifications
- Auth context not fully integrated (placeholder in CashbackWidget)

## Code Style

- TypeScript for type safety
- Tailwind CSS for styling
- Server components by default, `use client` only when needed
- No comments unless WHY is non-obvious
- Prefer utility functions in `lib/` over inline logic

## Dependencies

- `@supabase/supabase-js` - Database and auth
- `next` - Framework
- `react` - UI
- `tailwindcss` - Styling
- `lucide-react` - Icons

## Support Resources

- DEPLOYMENT.md - Detailed setup and troubleshooting
- README.md - Feature overview and quick start
- schema.sql - Database structure reference
