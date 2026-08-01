# 🌍 JamboCampus

**Uganda's first subscription travel company for students.**
Subscribe monthly → earn travel credits → explore the world in groups → refer friends and earn more.

A fast, static frontend (no build step) backed by Supabase (Postgres + auto REST API). Hosts free on Cloudflare Pages.

---

## 📁 What's in here

| File | What it is |
|------|-----------|
| `index.html` | **Home** screen — hero, live stats, how-it-works, featured trips |
| `trips.html` | **Trips** screen — full live trip catalogue |
| `membership.html` | **Plans** screen — the 4 tiers + how credits work |
| `refer.html` | **Refer** screen — referral engine + live leaderboard |
| `dashboard.html` | **Wallet** screen — enter your referral code to see credits, referrals, history |
| `assets/shell.js` | App shell — the top bar + bottom tab navigation injected on every screen |
| `assets/signup.js` | Reusable signup modal (works on any screen) |
| `assets/app.css` / `assets/ui.js` | Shared design system + UI helpers |
| `admin.html` | Admin panel — passcode-gated. See members, activate paid subscribers, record payments, export CSV |
| `documents.html` | Travel guide — passport, visas by country, health, checklist, hotels, sightseeing |
| `legal.html` | Terms of Service, Credits Policy, Cancellation & Refunds, Privacy Policy |
| `assets/jambo.js` | **The one config file.** Set your WhatsApp number, site URL, Supabase keys here |
| `manifest.webmanifest`, `sw.js`, `assets/icon-*.png` | Installable-app (PWA) files |
| `supabase/functions/jambo-pay/` | MTN MoMo payment Edge Function |
| `_headers` | Security headers for Cloudflare Pages |

The landing page also has a live **referral leaderboard** (top 10 referrers) that appears automatically once members start referring.

---

## ⚙️ Before you go live — 3 quick edits

Open **`assets/jambo.js`** and set:

1. `WHATSAPP_NUMBER` — your real number, international format, no `+` (e.g. `256772123456`)
2. `SITE_URL` — your live URL once deployed (e.g. `https://jambocampus.pages.dev`)
3. Supabase `SUPABASE_URL` / `SUPABASE_KEY` are already filled in and working.

Then **change the admin passcode** (see below).

---

## 🗄️ Backend — already built (Supabase)

The database is **live** in your Supabase project `vyrctsiyaihsysgpozdm`. All tables use a `jambo_` prefix so they don't collide with your other projects in that database.

**Tables:** `jambo_members`, `jambo_trips`, `jambo_referrals`, `jambo_credit_ledger`, `jambo_settings`

**Security model:** the member tables are locked with Row Level Security (no direct public access). The browser only ever calls a small set of safe database functions (RPCs):

| Function | Who calls it | Does |
|----------|--------------|------|
| `jambo_signup(...)` | public site | Creates a member, generates a unique referral code, links the referrer (2 levels) |
| `jambo_get_member(code)` | dashboard | Returns one member's own credits/referrals (no phone/email leaked) |
| `jambo_stats()` | site | Public aggregate counts (honest numbers) |
| `jambo_admin_list(passcode)` | admin | Full member list — passcode required |
| `jambo_admin_activate(passcode, code)` | admin | Marks a member paid → awards first-month credits + referral bonuses |
| `jambo_admin_add_payment(passcode, code)` | admin | Records another monthly payment → adds credits |

> The publishable Supabase key in `jambo.js` is **safe to expose** — it can only call the functions above and read active trips. It cannot read member data directly.

### Change the admin passcode (do this first!)

Run this in the Supabase SQL editor (replace with your own strong passcode):

```sql
update public.jambo_settings
set value = 'YOUR-NEW-STRONG-PASSCODE'
where key = 'admin_passcode';
```

### Credit values (edit anytime)

Monthly credits per tier live in the `jambo_tier_credits` function: Starter 10,000 · Explorer 42,000 · Voyager 97,500 · Elite 252,000. Referral bonuses: 15,000 (direct) / 7,500 (2nd level), awarded on activation.

### Add / edit trips

Trips render live from the `jambo_trips` table — edit them in the Supabase Table Editor, no code change needed.

---

## 🚀 Deploy

### 1. Push to GitHub

From this folder:

```bash
git init
git add .
git commit -m "JamboCampus launch"
git branch -M main
git remote add origin https://github.com/zealmugumya-creator/jambocampus.git
git push -u origin main
```

> Create the empty `jambocampus` repo first at github.com/zealmugumya-creator (or run `gh repo create zealmugumya-creator/jambocampus --public --source=. --push` once `gh auth login` is done).

### 2. Host on Cloudflare Pages (free)

1. Go to **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Pick the `jambocampus` repo.
3. Build settings: **Framework preset: None** · **Build command: (leave empty)** · **Output directory: `/`**.
4. Deploy. You get a free `https://jambocampus.pages.dev` URL.
5. Copy that URL back into `SITE_URL` in `assets/jambo.js`, commit, push — Cloudflare redeploys automatically.

### 3. Render — not needed

You do **not** need Render. The payment layer runs as a **Supabase Edge Function** (`jambo-pay`), already deployed at
`https://vyrctsiyaihsysgpozdm.supabase.co/functions/v1/jambo-pay`. Cloudflare hosts the frontend, Supabase runs everything else.

---

## 💳 Payments (MTN MoMo) — turning it on

The `jambo-pay` function is live but **dormant** until you add secrets (Supabase → Project → Edge Functions → Secrets):

| Secret | Where to get it |
|--------|-----------------|
| `MOMO_SUBSCRIPTION_KEY` | MTN MoMo Developer portal → Collections product → primary key |
| `MOMO_API_USER` | The API user UUID you create (sandbox: via the provisioning endpoint) |
| `MOMO_API_KEY` | The API key generated for that user |
| `MOMO_ENV` | `sandbox` while testing, `production` when live |
| `JAMBO_ADMIN_PASSCODE` | Same value as `jambo_settings.admin_passcode` (lets the function auto-credit members) |

Flow: the site calls the function with `{action:"request", code, phone, amount}` → the member approves the prompt on their phone → `{action:"confirm", reference, code}` verifies and auto-credits their wallet. Until secrets are set the function safely returns `{configured:false}` and you activate members by hand in the admin panel. **Airtel Money** is a documented TODO branch in the function.

---

## 📧 Email receipts (optional)

The `jambo-notify` Edge Function sends welcome/booking emails via [Resend](https://resend.com). It's **dormant** until you add secrets (Supabase → Edge Functions → Secrets):

| Secret | Notes |
|--------|-------|
| `RESEND_API_KEY` | from resend.com |
| `RESEND_FROM` | e.g. `JamboCampus <hello@yourdomain.com>` — needs a verified domain; until then Resend only delivers to your own account email |

Signup sends a welcome email automatically when the member enters an email address. Until configured, it safely no-ops (WhatsApp remains the main channel).

## 🖼️ Trip artwork

Each trip shows original SVG destination art (`assets/trip-art.js`) chosen by its `theme` (savanna, hills, beach, city, pyramids, domes, mountain, river). To use a real photo instead, paste a **Photo URL** in the admin trip editor — it overrides the artwork.

## 📱 Installable app (PWA)

The site is a full Progressive Web App — visitors can **install it to their home screen** like a native app:

- `manifest.webmanifest` + branded icons (`assets/icon-*.png`) + `sw.js` service worker (offline support, app-shell caching).
- An **Install app** button appears in the nav when the browser supports it; iOS users get "Add to Home Screen" guidance.
- After you change cached files, bump `CACHE = 'jambo-v1'` in `sw.js` to push the update to installed users.

---

## 🧪 Run locally

Any static server works. With Node:

```bash
npx serve -l 4321 .
```

Then open http://localhost:4321.

---

## 🛡️ Business guardrails baked in

- **Credits ≠ cash.** They only book travel, never withdraw — keeps you outside e-money regulation.
- **70% cap.** Credits cover at most 70% of a trip, so every booking still brings in real cash.
- **Referral bonuses pay on activation**, not signup — so fake signups earn nothing.
- **Staged visa payments** — members don't pay in full until a visa is approved.
- **Honest numbers** — the site shows real member counts from the database, not invented ones.

---

*Made for Ugandan students who are done dreaming about the world. 🇺🇬*
