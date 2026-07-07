# Wassel Ops — Phase 1 MVP

Lean delivery-ops SaaS for small Saudi courier businesses. One Next.js
project serves the marketing page, the owner dashboard, **and** the driver
PWA (`/driver`) — one Vercel deployment, one Supabase project, ~$0 to run
during the pilot.

## The Phase 1 flow

1. Owner self-serve signs up (`/signup`) — no approval step.
2. Owner uploads a waybill photo or PDF (`/dashboard/orders/new`).
3. `/api/ocr` stores the file, sends it to Veryfi, geocodes the extracted
   address (with a Postgres cache — no address billed twice), and creates
   the order as **pending_review**.
4. **Mandatory review step:** the owner sees every extracted field in an
   editable form (`/dashboard/orders`). Editing the address triggers a
   re-geocode on confirm. Nothing reaches a driver unreviewed.
5. Owner selects confirmed orders, picks a driver, hits **Build route** —
   `/api/routes/optimize` orders the stops (nearest-neighbor + 2-opt,
   no paid routing API).
6. Driver signs into the PWA (`/driver`), sees the ordered stop list,
   taps a stop → deep-links to Google Maps or Waze.
7. Driver marks each stop **delivered** (proof photo + auto timestamp +
   GPS) or **failed** (one of five reasons).
8. Owner's dashboard (`/dashboard`) shows live per-driver routes, stop
   statuses, failure reasons, and signed links to proof photos.

## Repo map

```
app/
  page.tsx                 marketing page
  login/ signup/           auth
  dashboard/               owner web app (today view, orders, drivers)
  driver/                  driver PWA (stop list, stop detail + POD)
  api/
    signup/                creates business + owner profile
    ocr/                   upload → Veryfi → geocode → pending_review order
    geocode/               re-geocode after manual address edits
    routes/optimize/       builds today's route for a driver
    drivers/               owner creates driver logins
lib/
  optimize.ts              nearest-neighbor + 2-opt (haversine)
  geocode.ts               Google Geocoding + cache + Saudi short-code check
  ocr.ts                   Veryfi client + field mapping
  supabase/                browser / server / service-role clients
supabase/migrations/       full schema + RLS + storage buckets
public/manifest.json, sw.js   PWA installability
```

## Accounts and keys you need before it runs

| Service | What for | Free tier? | Keys (→ `.env.local`) |
|---|---|---|---|
| **Supabase** (supabase.com) | DB, auth, file storage | Yes | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` |
| **Veryfi** (hub.veryfi.com) | OCR of waybills/invoices | Trial credits, then paid per doc | `VERYFI_CLIENT_ID`, `VERYFI_CLIENT_SECRET`, `VERYFI_USERNAME`, `VERYFI_API_KEY` |
| **Google Cloud** (console.cloud.google.com) | Geocoding API | $200/mo credit covers pilot volumes | `GOOGLE_GEOCODING_API_KEY` |
| **Saudi Post SPL** (api.address.gov.sa) | Optional short-code accuracy check | Yes (registration) | `SPL_API_KEY` (optional — everything works without it) |
| **Vercel** (vercel.com) | Hosting | Yes | — (env vars set in dashboard) |
| Firebase FCM | Push notifications | Yes | Deferred — wire in after the first pilot works |

## Run it locally

```bash
# 1. Install
npm install

# 2. Create a Supabase project, then in the SQL editor run:
#    supabase/migrations/0001_init.sql
#    (creates tables, RLS policies, and both storage buckets)

# 3. Configure
cp .env.example .env.local   # fill in the keys from the table above

# 4. Go
npm run dev                  # http://localhost:3000
```

Then walk the flow: sign up at `/signup` → add a driver at
`/dashboard/drivers` → upload a waybill → confirm the extracted fields →
build the route → open `/driver` in a second browser signed in as the
driver (on a phone, use "Add to Home Screen" to install the PWA).

**Note on testing the PWA on a real phone locally:** camera and
geolocation require HTTPS. Easiest path is `vercel dev` or just pushing
to a Vercel preview deployment and opening that URL on the phone.

## Deploy

1. Push to GitHub, import the repo in Vercel.
2. Add all `.env.local` vars in Vercel → Project → Settings → Environment
   Variables (`SUPABASE_SERVICE_ROLE_KEY` and the Veryfi/Google keys are
   server-only — never prefix them `NEXT_PUBLIC_`).
3. In Supabase → Auth → URL configuration, set your Vercel domain as the
   site URL.
4. Add PWA icons: drop `icon-192.png` and `icon-512.png` into
   `public/icons/` (any square logo works; realfavicongenerator.net makes
   the set in one step).

## Security model (multi-tenant)

- Every table carries `business_id`; **RLS is on everywhere**. Policies
  resolve the caller's business via `current_business_id()` — an owner
  can never read another business's rows even with a valid session.
- Drivers can read only their own routes/stops and update only their own
  stop statuses; they cannot touch orders or other drivers.
- Storage buckets are private; file paths start with `business_id` and
  policies gate on that first path segment. POD photos are viewed via
  short-lived signed URLs.
- The service-role key is used only in three server routes (signup,
  driver creation, geocode cache) and never reaches the browser.

## Deliberate Phase 1 limits

- Route start point = centroid of the day's stops (no depot yet — add a
  `businesses.depot_lat/lng` column when a pilot customer asks).
- Optimizer is straight-line distance, not road distance. Fine for MVP
  volumes; swap in OR-Tools server-side if a customer outgrows it.
- No offline queueing of POD uploads — the driver needs signal to mark a
  stop. The service worker only caches the app shell.
- Push notifications (FCM) are stubbed in `.env.example` and `sw.js` but
  not wired — track manually during the pilot.
- Out of scope per the brief: Salla/Zid, WhatsApp parsing, Moyasar
  billing, CSV import, analytics, multi-language UI.
