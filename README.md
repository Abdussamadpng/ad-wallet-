# AD WALLET — mobile-first starter

This is a starter project for the AD WALLET concept. It includes:
- Email sign-up/login using Supabase Auth
- User dashboard
- Read-only wallet and transaction history
- UPI withdrawal request form (records a request only)
- Supabase schema with row-level security (RLS)
- Campaign area intentionally disabled until a provider approves cash-incentivized Indian traffic

## Important limitations

This is **not** a live earning or payment system.
- No live ads are integrated.
- No rewards are credited.
- No UPI payment is sent.
- The withdrawal form stores a request for later admin review.
- Do not tell users that they will earn cash until your advertising provider gives written approval for India + cash rewards + the exact ad format.
- Never reward views/clicks on ordinary AdSense or AdMob ads. Do not ask users to click ads.
- Never put a Supabase service-role key in frontend code.

## What you need

- Android phone with Chrome
- Supabase account
- GitHub account
- Vercel account
- Later: approved incentivized advertising partner and payout provider account

## Step 1 — Create Supabase project

1. Open https://supabase.com/ and create a project.
2. Open SQL Editor.
3. Copy all content from `supabase/schema.sql` and run it.
4. Open Project Settings → API (or Connect).
5. Copy the Project URL and publishable/anon key.

## Step 2 — Configure project

1. Create a GitHub repository named `ad-wallet`.
2. Upload all files from this folder, preserving folder names.
3. In the repository root, create `.env.local` (locally) with:

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
```

For Vercel, add the same two values under Project → Settings → Environment Variables. Never add a service-role key.

## Step 3 — Deploy on Vercel

1. Open https://vercel.com/ and sign in with GitHub.
2. Import the `ad-wallet` repository.
3. Add the two environment variables.
4. Deploy.
5. Open the generated `.vercel.app` URL on Android Chrome.

## Step 4 — Test safely

1. Sign up with your own email.
2. Confirm email if Supabase email confirmation is enabled.
3. Sign in.
4. Confirm dashboard loads and balances show ₹0.00.
5. Submit a test UPI withdrawal request only with your own test UPI ID. It will not transfer money.

## Step 5 — Admin setup (manual, before real users)

The schema intentionally does not provide client-side admin privileges or a public admin page. Before operating:
1. Create a separate trusted admin account.
2. Promote its `profiles.role` to `admin` using Supabase SQL Editor, after checking the correct auth user UUID.
3. Build admin-only server routes using a server-side session check and least-privilege database access.
4. Add RLS policies for admin review only after server-side authorization is implemented.
5. Keep all service-role secrets server-side.

Do not simply expose a hidden admin URL; that is not security.

## Step 6 — Reward provider integration (later)

Before adding any video:
1. Contact the provider and get written confirmation that it accepts Indian users, cash-equivalent rewards, and incentivized video views.
2. Confirm its integration method, callback signature, fraud rules, settlement minimum and payout terms.
3. Implement a server endpoint that verifies signed callbacks or queries the provider server-to-server.
4. Store a unique provider completion ID in `ad_views` to prevent duplicate credit.
5. Credit rewards through a trusted server/database transaction only after verification and after the advertiser revenue is confirmed.
6. Do not use AdSense/AdMob standard ads for cash rewards.

## Android app

Start with the responsive website. To make it installable as a PWA, add a valid web app manifest, icons, service worker and HTTPS. A native Android app can be created later (for example with Capacitor), but Google Play approval and developer registration may involve fees. A website shortcut is not the same as a published Play Store app.

## Production checklist

- [ ] Provider written approval for cash rewards in India
- [ ] Privacy policy, terms, reward and withdrawal policy
- [ ] Age and consent requirements reviewed
- [ ] Fraud prevention and rate limits
- [ ] Server-side provider verification
- [ ] Atomic ledger and audit logs
- [ ] Admin access control and MFA
- [ ] Payout provider KYC and UPI payout approval
- [ ] Tax/accounting review
- [ ] Security review and backup plan
