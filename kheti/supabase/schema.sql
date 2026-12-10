-- KRISHIWALE minimum production schema for farmer MVP.
-- Run once in Supabase SQL Editor. Safe to re-run.

create extension if not exists pgcrypto;

create table if not exists public.farmer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (length(trim(full_name)) > 0),
  district text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.farms (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  area_acres numeric(12,2) check (area_acres is null or area_acres > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.crops (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_en text not null,
  name_hi text not null,
  active boolean not null default true
);

create table if not exists public.scan_records (
  id uuid primary key default gen_random_uuid(),
  farmer_id uuid not null references auth.users(id) on delete cascade,
  crop_id uuid not null references public.crops(id),
  plant_part text not null check (plant_part in ('leaf','stem','root','fruit','grain','whole_plant')),
  client_ref text not null unique,
  status text not null default 'awaiting_expert' check (status in ('awaiting_expert','in_review','reviewed','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.scan_images (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid not null references public.scan_records(id) on delete cascade,
  storage_path text not null unique,
  created_at timestamptz not null default now()
);

create index if not exists farms_owner_created_idx on public.farms(owner_id, created_at desc);
create index if not exists scans_farmer_created_idx on public.scan_records(farmer_id, created_at desc);
create index if not exists scan_images_scan_idx on public.scan_images(scan_id);

alter table public.farmer_profiles enable row level security;
alter table public.farms enable row level security;
alter table public.crops enable row level security;
alter table public.scan_records enable row level security;
alter table public.scan_images enable row level security;

drop policy if exists "Farmers read own profile" on public.farmer_profiles;
create policy "Farmers read own profile" on public.farmer_profiles for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Farmers insert own profile" on public.farmer_profiles;
create policy "Farmers insert own profile" on public.farmer_profiles for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Farmers update own profile" on public.farmer_profiles;
create policy "Farmers update own profile" on public.farmer_profiles for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Farmers read own farms" on public.farms;
create policy "Farmers read own farms" on public.farms for select to authenticated using (auth.uid() = owner_id);
drop policy if exists "Farmers add own farms" on public.farms;
create policy "Farmers add own farms" on public.farms for insert to authenticated with check (auth.uid() = owner_id);
drop policy if exists "Farmers update own farms" on public.farms;
create policy "Farmers update own farms" on public.farms for update to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
drop policy if exists "Farmers delete own farms" on public.farms;
create policy "Farmers delete own farms" on public.farms for delete to authenticated using (auth.uid() = owner_id);

drop policy if exists "Anyone signed in can read active crops" on public.crops;
create policy "Anyone signed in can read active crops" on public.crops for select to authenticated using (active = true);

drop policy if exists "Farmers read own scans" on public.scan_records;
create policy "Farmers read own scans" on public.scan_records for select to authenticated using (auth.uid() = farmer_id);
drop policy if exists "Farmers create own scans" on public.scan_records;
create policy "Farmers create own scans" on public.scan_records for insert to authenticated with check (auth.uid() = farmer_id);
drop policy if exists "Farmers delete own scans" on public.scan_records;
create policy "Farmers delete own scans" on public.scan_records for delete to authenticated using (auth.uid() = farmer_id);

drop policy if exists "Farmers read images for own scans" on public.scan_images;
create policy "Farmers read images for own scans" on public.scan_images for select to authenticated
using (exists (select 1 from public.scan_records s where s.id = scan_id and s.farmer_id = auth.uid()));
drop policy if exists "Farmers add images to own scans" on public.scan_images;
create policy "Farmers add images to own scans" on public.scan_images for insert to authenticated
with check (exists (select 1 from public.scan_records s where s.id = scan_id and s.farmer_id = auth.uid()));

insert into public.crops (slug, name_en, name_hi) values
 ('rice','Rice','धान'),
 ('wheat','Wheat','गेहूँ'),
 ('maize','Maize','मक्का'),
 ('sugarcane','Sugarcane','गन्ना'),
 ('potato','Potato','आलू'),
 ('tomato','Tomato','टमाटर'),
 ('mustard','Mustard','सरसों'),
 ('gram','Chickpea','चना'),
 ('lentil','Lentil','मसूर'),
 ('onion','Onion','प्याज़')
on conflict (slug) do update set name_en = excluded.name_en, name_hi = excluded.name_hi, active = true;

grant usage on schema public to authenticated;
grant select, insert, update on public.farmer_profiles to authenticated;
grant select, insert, update, delete on public.farms to authenticated;
grant select on public.crops to authenticated;
grant select, insert, delete on public.scan_records to authenticated;
grant select, insert on public.scan_images to authenticated;
