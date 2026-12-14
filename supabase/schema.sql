-- Glow Lush Salon & Makeover Studio — Supabase Schema & RLS
-- Run this in Supabase SQL Editor after creating your project.

create extension if not exists "pgcrypto";

-- 1. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  image_url text,
  accent text not null default 'gold' check (accent in ('gold', 'blush', 'teal', 'yellow')),
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Services
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  name text not null,
  description text not null default '',
  image_url text,
  price numeric(10,2), -- null displays "Ask for price"
  duration text not null default '',
  is_popular boolean not null default false,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.services add column if not exists image_url text;

-- 3. Offers & Packages
create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  description text not null default '',
  price numeric(10,2), -- null displays "Ask for price"
  validity text not null default '',
  image_url text,
  badge text not null default '',
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Stylists / Team
create table if not exists public.stylists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  bio text not null default '',
  specialties text[] not null default '{}',
  photo_url text,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Gallery Items (Photos & Reels)
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  media_type text not null check (media_type in ('photo', 'video')),
  url text not null,
  webm_url text,
  poster_url text,
  blur_data_url text,
  caption text not null default '',
  category text not null default 'Bridal',
  object_position text not null default 'center 20%',
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Reviews (Admin-managed)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  rating int not null check (rating between 1 and 5),
  text text not null,
  source text not null default 'Google',
  is_sample boolean not null default false,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Appointments
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  service_id text not null,
  service_name text not null,
  stylist_id text,
  stylist_name text not null default 'Any available stylist',
  preferred_date date not null,
  preferred_time text not null,
  customer_name text not null,
  customer_phone text not null,
  notes text not null default '',
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. Site Settings (singleton row id = 1)
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  business_name text not null,
  tagline text not null default '',
  announcement_text text not null default '',
  phone text not null,
  whatsapp text not null,
  address text not null,
  landmark text not null default '',
  timings text not null default '',
  hero_headline text not null default '',
  hero_subheadline text not null default '',
  instagram_url text not null default '',
  youtube_url text not null default '',
  justdial_url text not null default '',
  google_maps_url text not null default '',
  google_review_url text not null default '',
  updated_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists idx_services_category on public.services(category_id);
create index if not exists idx_appointments_status_date on public.appointments(status, preferred_date);
create index if not exists idx_gallery_sort on public.gallery_items(sort_order);

-- Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

do $$
declare
  t text;
begin
  foreach t in array array['categories','services','offers','stylists','gallery_items','reviews','appointments','settings']
  loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I;', t, t);
    execute format('create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at();', t, t);
  end loop;
end;
$$;

-- Enable Row Level Security
alter table public.categories enable row level security;
alter table public.services enable row level security;
alter table public.offers enable row level security;
alter table public.stylists enable row level security;
alter table public.gallery_items enable row level security;
alter table public.reviews enable row level security;
alter table public.appointments enable row level security;
alter table public.settings enable row level security;

-- Public read policies (active content only)
create policy "Public read active categories" on public.categories
  for select using (is_active = true);

create policy "Public read active services" on public.services
  for select using (is_active = true);

create policy "Public read active offers" on public.offers
  for select using (is_active = true);

create policy "Public read active stylists" on public.stylists
  for select using (is_active = true);

create policy "Public read active gallery_items" on public.gallery_items
  for select using (is_active = true);

create policy "Public read visible reviews" on public.reviews
  for select using (is_visible = true);

create policy "Public read settings" on public.settings
  for select using (true);

-- Public INSERT only on appointments (must enter as pending)
create policy "Public insert pending appointments" on public.appointments
  for insert with check (status = 'pending');

-- Authenticated Admin full access
create policy "Admin all categories" on public.categories
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "Admin all services" on public.services
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "Admin all offers" on public.offers
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "Admin all stylists" on public.stylists
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "Admin all gallery_items" on public.gallery_items
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "Admin all reviews" on public.reviews
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "Admin all appointments" on public.appointments
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "Admin all settings" on public.settings
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- Storage bucket for admin media uploads
insert into storage.buckets (id, name, public)
values ('salon-media', 'salon-media', true)
on conflict (id) do nothing;

create policy "Public read salon-media" on storage.objects
  for select using (bucket_id = 'salon-media');

create policy "Admin write salon-media" on storage.objects
  for insert with check (bucket_id = 'salon-media' and auth.role() = 'authenticated');

create policy "Admin update salon-media" on storage.objects
  for update using (bucket_id = 'salon-media' and auth.role() = 'authenticated');

create policy "Admin delete salon-media" on storage.objects
  for delete using (bucket_id = 'salon-media' and auth.role() = 'authenticated');
