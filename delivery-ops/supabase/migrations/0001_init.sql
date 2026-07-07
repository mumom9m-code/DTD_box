-- ============================================================
-- Delivery Ops — Phase 1 schema
-- Multi-tenant: every row belongs to a business_id.
-- RLS guarantees a business only ever sees its own data.
-- ============================================================

create type user_role as enum ('owner', 'driver');
create type order_status as enum ('pending_review', 'confirmed', 'assigned', 'completed');
create type stop_status as enum ('pending', 'delivered', 'failed');
create type failure_reason as enum (
  'customer_not_available',
  'wrong_number',
  'refused_delivery',
  'incorrect_address',
  'no_response'
);

-- ---------- Tenancy ----------
create table businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

-- One profile per auth user. Owners self-serve sign up; drivers are
-- created by their owner (see /api/drivers).
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  role user_role not null,
  full_name text not null,
  phone text,
  created_at timestamptz not null default now()
);

-- Helper: the caller's business. SECURITY DEFINER so it can be used
-- inside RLS policies without recursion.
create or replace function current_business_id()
returns uuid language sql stable security definer set search_path = public as $$
  select business_id from profiles where id = auth.uid()
$$;

create or replace function current_role_is(r user_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from profiles where id = auth.uid() and role = r)
$$;

-- ---------- Orders ----------
create table orders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  source_file_path text,                -- storage path of the uploaded waybill/invoice
  recipient_name text,
  recipient_phone text,
  address_text text,
  national_address_code text,           -- Saudi short code e.g. RRRD2929 (4 letters + 4 digits)
  lat double precision,
  lng double precision,
  status order_status not null default 'pending_review',
  ocr_raw jsonb,                        -- full OCR payload, kept for debugging extraction quality
  created_at timestamptz not null default now()
);
create index orders_business_date_idx on orders (business_id, created_at desc);

-- ---------- Routes ----------
create table routes (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  driver_id uuid not null references profiles(id),
  route_date date not null default (now() at time zone 'Asia/Riyadh')::date,
  created_at timestamptz not null default now(),
  unique (driver_id, route_date)
);

create table route_stops (
  id uuid primary key default gen_random_uuid(),
  route_id uuid not null references routes(id) on delete cascade,
  order_id uuid not null references orders(id),
  business_id uuid not null references businesses(id) on delete cascade,
  seq int not null,                     -- optimized visit order, 1-based
  status stop_status not null default 'pending',
  failure_reason failure_reason,
  pod_photo_path text,                  -- storage path (photo or signature image)
  delivered_at timestamptz,
  delivered_lat double precision,
  delivered_lng double precision,
  unique (route_id, order_id)
);
create index route_stops_route_idx on route_stops (route_id, seq);

-- ---------- Geocode cache (never geocode the same address twice) ----------
create table geocode_cache (
  address_hash text primary key,        -- sha256 of normalized address text
  address_text text not null,
  lat double precision not null,
  lng double precision not null,
  provider text not null default 'google',
  created_at timestamptz not null default now()
);

-- ============================================================
-- Row Level Security
-- ============================================================
alter table businesses  enable row level security;
alter table profiles    enable row level security;
alter table orders      enable row level security;
alter table routes      enable row level security;
alter table route_stops enable row level security;
alter table geocode_cache enable row level security;  -- server-only (service role)

-- businesses: members can read their own business; inserts happen at
-- signup via the signup flow (authenticated user creates it, then their
-- profile is attached in the same transaction from the server).
create policy "members read own business" on businesses
  for select using (id = current_business_id());

-- profiles: read everyone in your business (owner needs driver list,
-- driver needs own row); only edit your own row.
create policy "read own business profiles" on profiles
  for select using (business_id = current_business_id());
create policy "update own profile" on profiles
  for update using (id = auth.uid());

-- orders: owners manage; drivers can read orders on their own routes.
create policy "owner full access to orders" on orders
  for all using (business_id = current_business_id() and current_role_is('owner'))
  with check (business_id = current_business_id());
create policy "driver reads own route orders" on orders
  for select using (
    exists (
      select 1 from route_stops rs join routes r on r.id = rs.route_id
      where rs.order_id = orders.id and r.driver_id = auth.uid()
    )
  );

-- routes: owner manages; driver reads own.
create policy "owner full access to routes" on routes
  for all using (business_id = current_business_id() and current_role_is('owner'))
  with check (business_id = current_business_id());
create policy "driver reads own routes" on routes
  for select using (driver_id = auth.uid());

-- route_stops: owner manages; driver reads own and updates status/POD
-- fields on own stops.
create policy "owner full access to stops" on route_stops
  for all using (business_id = current_business_id() and current_role_is('owner'))
  with check (business_id = current_business_id());
create policy "driver reads own stops" on route_stops
  for select using (
    exists (select 1 from routes r where r.id = route_stops.route_id and r.driver_id = auth.uid())
  );
create policy "driver updates own stops" on route_stops
  for update using (
    exists (select 1 from routes r where r.id = route_stops.route_id and r.driver_id = auth.uid())
  );

-- ============================================================
-- Storage buckets
-- ============================================================
insert into storage.buckets (id, name, public) values
  ('order-uploads', 'order-uploads', false),
  ('proof-of-delivery', 'proof-of-delivery', false);

-- Files are stored under <business_id>/<filename>; the first path
-- segment gates access.
create policy "business reads own uploads" on storage.objects
  for select using (
    bucket_id in ('order-uploads', 'proof-of-delivery')
    and (storage.foldername(name))[1] = current_business_id()::text
  );
create policy "business writes own uploads" on storage.objects
  for insert with check (
    bucket_id in ('order-uploads', 'proof-of-delivery')
    and (storage.foldername(name))[1] = current_business_id()::text
  );
