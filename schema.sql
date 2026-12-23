-- AD WALLET starter schema. Run in Supabase SQL Editor.
-- All money amounts are stored as integer paise, never floating point.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.wallets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  available_paise bigint not null default 0 check (available_paise >= 0),
  pending_paise bigint not null default 0 check (pending_paise >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('reward','withdrawal','adjustment')),
  amount_paise bigint not null check (amount_paise > 0),
  status text not null default 'pending' check (status in ('pending','approved','rejected','paid')),
  reference text,
  created_at timestamptz not null default now()
);

create table if not exists public.withdrawals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount_paise bigint not null check (amount_paise >= 5000),
  upi_id text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected','paid')),
  admin_note text,
  created_at timestamptz not null default now()
);

create table if not exists public.ad_campaigns (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  provider text not null,
  status text not null default 'paused' check (status in ('draft','paused','active','ended')),
  cash_rewards_allowed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.ad_views (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  campaign_id uuid not null references public.ad_campaigns(id),
  provider_completion_id text unique,
  status text not null default 'pending' check (status in ('pending','verified','rejected')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.wallets enable row level security;
alter table public.transactions enable row level security;
alter table public.withdrawals enable row level security;
alter table public.ad_campaigns enable row level security;
alter table public.ad_views enable row level security;

-- New accounts receive a profile and empty wallet automatically.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles(id,email) values(new.id,new.email)
  on conflict (id) do nothing;
  insert into public.wallets(user_id) values(new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Users can read only their own profile, wallet, transactions and withdrawals.
create policy "read own profile" on public.profiles for select using (auth.uid() = id);
create policy "read own wallet" on public.wallets for select using (auth.uid() = user_id);
create policy "read own transactions" on public.transactions for select using (auth.uid() = user_id);
create policy "read own withdrawals" on public.withdrawals for select using (auth.uid() = user_id);

-- Users may submit withdrawal requests only for themselves.
create policy "submit own withdrawal" on public.withdrawals for insert
with check (auth.uid() = user_id and status = 'pending');

-- Campaigns shown to users only when active AND cash reward permission is confirmed.
create policy "read eligible active campaigns" on public.ad_campaigns for select
using (status = 'active' and cash_rewards_allowed = true);

-- No client-side insert/update policies for wallets, transactions or ad_views.
-- Reward credits must be issued only by a trusted server after provider-side
-- completion verification. Never put a Supabase service-role key in the browser.
