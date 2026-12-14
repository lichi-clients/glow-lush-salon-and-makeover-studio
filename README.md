# GLOW LUSH SALON & MAKEOVER STUDIO — Website & Admin Panel

Official salon website and mobile-friendly admin dashboard for **GLOW LUSH SALON & MAKEOVER STUDIO** (Siris Raju St, Brindavan Colony, Sriram Nagar, Benz Circle, Vijayawada, Andhra Pradesh 520010 — beside Sindhu Bhavan).

Built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Zod**, and **Supabase** (Postgres, Auth, Storage) with automatic **Demo Mode** fallback.

---

## Quick Start (Local Demo Mode)

When Supabase environment variables are empty, the app automatically runs in **Demo Mode** using seeded data (`src/data/seed.ts`) and an in-memory/temp-file store so every public page, booking submission, and admin CRUD flow works immediately.

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` (already configured for local demo):
   ```bash
   cp .env.example .env.local
   ```
   Set `DEMO_ADMIN_EMAIL`, `DEMO_ADMIN_PASSWORD`, and `DEMO_SESSION_SECRET` in `.env.local`.
3. (Optional) Re-run the media optimization script (`sharp` + `ffmpeg-static`) if source assets change:
   ```bash
   npm run media:process
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   - Public site: `http://localhost:3000`
   - Admin panel: `http://localhost:3000/admin` (sign in using `DEMO_ADMIN_EMAIL` / `DEMO_ADMIN_PASSWORD` from `.env.local`)

---

## Connecting Supabase (Production Setup)

1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard and run the contents of [`supabase/schema.sql`](./supabase/schema.sql).
   - Creates tables: `categories`, `services`, `offers`, `stylists`, `gallery_items`, `reviews`, `appointments`, `settings`.
   - Configures Row Level Security (RLS): public can read active content and **INSERT** pending appointments only; authenticated admin has full CRUD.
   - Creates the `salon-media` public storage bucket with authenticated upload policies.
3. Create your Admin user in Supabase **Authentication → Users → Add user** (email + password).
4. Seed initial data into Supabase tables from `src/data/seed.ts` (categories, services, offers, stylists, gallery_items, settings).
5. Fill in `.env.local` (or Vercel Environment Variables):
   ```env
   NEXT_PUBLIC_SITE_URL=https://your-domain.com
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   SUPABASE_SERVICE_ROLE_KEY=eyJ...
   ```

---

## Deploying to Vercel

1. Push this repository to GitHub/GitLab.
2. Import the project in Vercel.
3. Add the environment variables from `.env.example` in **Project Settings → Environment Variables**.
4. Deploy!

---

## Client Confirmation Checklist (`TODO_CONFIRM`)

All sample data lives in [`src/data/seed.ts`](./src/data/seed.ts) and is marked with `TODO_CONFIRM`. Before going live, confirm with the salon owner:

- [ ] **Service Menu & Prices**: All 11 sample services currently have `price = null` (`"Ask for price"`). Replace/update prices, durations, and descriptions via `/admin` → **Services**.
- [ ] **Offers & Packages**: 3 sample packages currently show `"Ask for price"`. Confirm exact bridal & salon package names, inclusions, validity, and rates via `/admin` → **Offers**.
- [ ] **Stylists / Team**: Confirm whether Molleti Jayastri's title/bio should be displayed as Studio Lead and provide real names, roles, bios, and photos for additional stylists via `/admin` → **Stylists**.
- [ ] **Opening Hours**: Confirm actual studio opening/closing hours and weekly off-day via `/admin` → **Settings**.
- [ ] **Reviews**: 0 real reviews are seeded. Add verified customer reviews from Google / Justdial via `/admin` → **Reviews**.
- [ ] **Secondary Contact**: `8522933008` (Santhosh) is stored internally in `src/data/seed.ts` (`BRAND_CONFIG.internalSecondaryContact`) and is not shown publicly. Confirm if it should stay internal-only.
- [ ] **About Copy**: Expand the studio story on `/about` if the owner wishes to share specific background details.

---

Website by Lichi Digital
