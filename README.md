# 🌍 JamboCampus

**Uganda's first subscription travel company for students.**
Subscribe monthly → earn travel credits → explore the world in groups → refer friends and earn more.

A fast, static frontend (no build step) backed by Supabase (Postgres + auto REST API). Hosts free on Cloudflare Pages.

---

## 📁 What's in here

| File | What it is |
|------|-----------|
| `index.html` | Landing page — live trips, live stats, working signup + referral engine |
| `dashboard.html` | Member wallet — enter your referral code to see credits, referrals, history |
| `admin.html` | Admin panel — passcode-gated. See members, activate paid subscribers, record payments, export CSV |
| `documents.html` | Travel guide — passport, visas by country, health, checklist, hotels, sightseeing |
| `assets/jambo.js` | **The one config file.** Set your WhatsApp number, site URL, Supabase keys here |
| `_headers` | Security headers for Cloudflare Pages |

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

### 3. Render — optional, not needed yet

This app needs **no Render service today** — Cloudflare hosts the frontend and Supabase is the backend. Add a Render web service later only when you build a **payments webhook** (MTN / Airtel Money confirmation) — that's the one piece that needs a small server. Until then, activate paying members manually in `admin.html`.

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
