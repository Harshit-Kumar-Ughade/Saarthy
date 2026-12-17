-- =========================================================
-- Saarthy — Supabase PostgreSQL Schema & Row Level Security
-- Run this script in your Supabase SQL Editor
-- =========================================================

-- 1. Helper function for updated_at timestamps
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. User Profiles (Medical ID, Emergency Numbers, Preferences)
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  phone text,
  display_name text,
  medical_id jsonb not null default '{}'::jsonb,
  emergency_numbers jsonb not null default '{}'::jsonb,
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_profiles add column if not exists updated_at timestamptz not null default now();

drop trigger if exists trg_user_profiles_updated_at on public.user_profiles;
create trigger trg_user_profiles_updated_at
  before update on public.user_profiles
  for each row execute function public.set_updated_at();

alter table public.user_profiles enable row level security;

drop policy if exists "Users can view own profile" on public.user_profiles;
create policy "Users can view own profile"
  on public.user_profiles for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own profile" on public.user_profiles;
create policy "Users can insert own profile"
  on public.user_profiles for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own profile" on public.user_profiles;
create policy "Users can update own profile"
  on public.user_profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own profile" on public.user_profiles;
create policy "Users can delete own profile"
  on public.user_profiles for delete
  using (auth.uid() = user_id);

-- 3. Medicines
create table if not exists public.medicines (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  dosage text not null,
  date text not null,
  time text not null,
  period text not null,
  notes text default '',
  taken boolean not null default false,
  taken_at text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.medicines add column if not exists updated_at timestamptz not null default now();

drop trigger if exists trg_medicines_updated_at on public.medicines;
create trigger trg_medicines_updated_at
  before update on public.medicines
  for each row execute function public.set_updated_at();

alter table public.medicines enable row level security;

drop policy if exists "Users can view own medicines" on public.medicines;
create policy "Users can view own medicines"
  on public.medicines for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own medicines" on public.medicines;
create policy "Users can insert own medicines"
  on public.medicines for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own medicines" on public.medicines;
create policy "Users can update own medicines"
  on public.medicines for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own medicines" on public.medicines;
create policy "Users can delete own medicines"
  on public.medicines for delete
  using (auth.uid() = user_id);

-- 4. Daily Routines
create table if not exists public.routines (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  time text not null,
  category text not null,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.routines add column if not exists updated_at timestamptz not null default now();

drop trigger if exists trg_routines_updated_at on public.routines;
create trigger trg_routines_updated_at
  before update on public.routines
  for each row execute function public.set_updated_at();

alter table public.routines enable row level security;

drop policy if exists "Users can view own routines" on public.routines;
create policy "Users can view own routines"
  on public.routines for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own routines" on public.routines;
create policy "Users can insert own routines"
  on public.routines for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own routines" on public.routines;
create policy "Users can update own routines"
  on public.routines for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own routines" on public.routines;
create policy "Users can delete own routines"
  on public.routines for delete
  using (auth.uid() = user_id);

-- 5. Doctor Appointments
create table if not exists public.appointments (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  doctor text not null,
  specialty text not null,
  date text not null,
  time text not null,
  clinic text not null,
  phone text default '',
  notes text default '',
  status text not null default 'Upcoming',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.appointments add column if not exists updated_at timestamptz not null default now();

drop trigger if exists trg_appointments_updated_at on public.appointments;
create trigger trg_appointments_updated_at
  before update on public.appointments
  for each row execute function public.set_updated_at();

alter table public.appointments enable row level security;

drop policy if exists "Users can view own appointments" on public.appointments;
create policy "Users can view own appointments"
  on public.appointments for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own appointments" on public.appointments;
create policy "Users can insert own appointments"
  on public.appointments for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own appointments" on public.appointments;
create policy "Users can update own appointments"
  on public.appointments for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own appointments" on public.appointments;
create policy "Users can delete own appointments"
  on public.appointments for delete
  using (auth.uid() = user_id);

-- 6. Family Contacts
create table if not exists public.contacts (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  relation text not null,
  phone text not null,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.contacts add column if not exists updated_at timestamptz not null default now();

drop trigger if exists trg_contacts_updated_at on public.contacts;
create trigger trg_contacts_updated_at
  before update on public.contacts
  for each row execute function public.set_updated_at();

alter table public.contacts enable row level security;

drop policy if exists "Users can view own contacts" on public.contacts;
create policy "Users can view own contacts"
  on public.contacts for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own contacts" on public.contacts;
create policy "Users can insert own contacts"
  on public.contacts for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own contacts" on public.contacts;
create policy "Users can update own contacts"
  on public.contacts for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own contacts" on public.contacts;
create policy "Users can delete own contacts"
  on public.contacts for delete
  using (auth.uid() = user_id);

-- 7. Health Vitals
create table if not exists public.vitals (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  value text not null,
  date text not null,
  time text not null,
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.vitals add column if not exists updated_at timestamptz not null default now();

drop trigger if exists trg_vitals_updated_at on public.vitals;
create trigger trg_vitals_updated_at
  before update on public.vitals
  for each row execute function public.set_updated_at();

alter table public.vitals enable row level security;

drop policy if exists "Users can view own vitals" on public.vitals;
create policy "Users can view own vitals"
  on public.vitals for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own vitals" on public.vitals;
create policy "Users can insert own vitals"
  on public.vitals for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own vitals" on public.vitals;
create policy "Users can update own vitals"
  on public.vitals for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own vitals" on public.vitals;
create policy "Users can delete own vitals"
  on public.vitals for delete
  using (auth.uid() = user_id);
