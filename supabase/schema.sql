-- BillFromDeal database schema.
-- NOTE: this Supabase project is shared with other apps, so EVERYTHING here is prefixed `bfd_`
-- and nothing that already exists (tables, triggers, policies, functions) is dropped or altered.
-- Run this ONCE in Supabase Dashboard > SQL Editor (it is idempotent).
-- Everything is protected with Row Level Security: users can only see their own rows.


-- ---------------------------------------------------------------- profiles
create table if not exists public.bfd_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  company text,
  currency text not null default 'USD',
  plan text not null default 'trial' check (plan in ('trial','launch','growth','scale','enterprise')),
  plan_status text not null default 'trialing' check (plan_status in ('trialing','active','past_due','canceled')),
  stripe_customer_id text,
  created_at timestamptz not null default now()
);

-- Users may edit their own profile, but NEVER their plan (only the service role / webhook can).
create or replace function public.bfd_protect_plan_columns() returns trigger
language plpgsql set search_path = public as $$
begin
  -- Runs as the caller (NOT security definer). Only the service role (verified Stripe webhook / admin)
  -- or a direct SQL-editor session (auth.role() is null) may change plan fields.
  if coalesce(auth.role(), 'service_role') <> 'service_role' then
    new.plan := old.plan;
    new.plan_status := old.plan_status;
    new.stripe_customer_id := old.stripe_customer_id;
  end if;
  return new;
end $$;
drop trigger if exists bfd_protect_plan on public.bfd_profiles;
create trigger bfd_protect_plan before update on public.bfd_profiles
  for each row execute function public.bfd_protect_plan_columns();

create or replace function public.bfd_handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.bfd_profiles (id, email, full_name, company)
  values (new.id, new.email,
          coalesce(new.raw_user_meta_data->>'full_name',''),
          coalesce(new.raw_user_meta_data->>'company',''))
  on conflict (id) do nothing;
  insert into public.bfd_notifications (user_id, title, body)
  values (new.id, 'Welcome to BillFromDeal', 'Create your first deal to generate invoices and a revenue schedule.');
  return new;
end $$;

-- ---------------------------------------------------------------- tables
create table if not exists public.bfd_customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  name text not null,
  email text,
  company text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.bfd_deals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  customer_id uuid references public.bfd_customers(id) on delete set null,
  name text not null,
  description text,
  total_value numeric(14,2) not null check (total_value >= 0),
  currency text not null default 'USD',
  start_date date not null,
  end_date date not null,
  billing_frequency text not null check (billing_frequency in ('one_time','monthly','quarterly','annual','milestone')),
  payment_terms_days int not null default 30 check (payment_terms_days between 0 and 365),
  status text not null default 'active' check (status in ('draft','active','completed','cancelled')),
  contract_path text,
  ai_extracted jsonb,
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);

create table if not exists public.bfd_invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  deal_id uuid references public.bfd_deals(id) on delete cascade,
  customer_id uuid references public.bfd_customers(id) on delete set null,
  number text not null,
  description text,
  issue_date date not null,
  due_date date not null,
  period_start date,
  period_end date,
  amount numeric(14,2) not null check (amount >= 0),
  status text not null default 'draft' check (status in ('draft','sent','paid','void')),
  sent_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.bfd_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null,
  body text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.bfd_usage_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  kind text not null,
  created_at timestamptz not null default now()
);

-- Written only by the Stripe webhook (service role). Idempotent on event id.
create table if not exists public.bfd_payment_events (
  id uuid primary key default gen_random_uuid(),
  stripe_event_id text unique not null,
  user_id uuid references auth.users(id) on delete set null,
  email text,
  plan text,
  amount_total bigint,
  event_type text,
  created_at timestamptz not null default now()
);

create index if not exists bfd_deals_user_idx on public.bfd_deals(user_id);
create index if not exists bfd_invoices_user_idx on public.bfd_invoices(user_id, due_date);
create index if not exists bfd_invoices_deal_idx on public.bfd_invoices(deal_id);
create index if not exists bfd_customers_user_idx on public.bfd_customers(user_id);
create index if not exists bfd_usage_user_idx on public.bfd_usage_events(user_id, created_at);

drop trigger if exists bfd_on_auth_user_created on auth.users;
create trigger bfd_on_auth_user_created after insert on auth.users
  for each row execute function public.bfd_handle_new_user();

-- ---------------------------------------------------------------- plan limits
create or replace function public.bfd_plan_deal_limit(p text) returns int
language sql immutable as $$
  select case p when 'trial' then 3 when 'launch' then 25 when 'growth' then 100 when 'scale' then 500 else 100000 end
$$;

create or replace function public.bfd_enforce_deal_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare cur_plan text; cur_status text; cnt int;
begin
  select plan, plan_status into cur_plan, cur_status from public.bfd_profiles where id = new.user_id;
  if cur_plan is null then cur_plan := 'trial'; end if;
  if cur_status = 'canceled' then
    raise exception 'Your subscription is canceled. Choose a plan to add deals.' using errcode = 'P0001';
  end if;
  select count(*) into cnt from public.bfd_deals
    where user_id = new.user_id and status in ('draft','active');
  if cnt >= public.bfd_plan_deal_limit(cur_plan) then
    raise exception 'Plan limit reached: % allows % active deals. Upgrade to add more.', cur_plan, public.bfd_plan_deal_limit(cur_plan)
      using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists bfd_deals_limit on public.bfd_deals;
create trigger bfd_deals_limit before insert on public.bfd_deals
  for each row execute function public.bfd_enforce_deal_limit();

-- ---------------------------------------------------------------- RLS
alter table public.bfd_profiles enable row level security;
alter table public.bfd_customers enable row level security;
alter table public.bfd_deals enable row level security;
alter table public.bfd_invoices enable row level security;
alter table public.bfd_notifications enable row level security;
alter table public.bfd_usage_events enable row level security;
alter table public.bfd_payment_events enable row level security;

do $$
declare t text;
begin
  foreach t in array array['bfd_customers','bfd_deals','bfd_invoices','bfd_notifications','bfd_usage_events'] loop
    execute format('drop policy if exists "%1$s_owner" on public.%1$s', t);
    execute format('create policy "%1$s_owner" on public.%1$s for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;

drop policy if exists bfd_profiles_select on public.bfd_profiles;
drop policy if exists bfd_profiles_update on public.bfd_profiles;
drop policy if exists bfd_profiles_insert on public.bfd_profiles;
create policy bfd_profiles_select on public.bfd_profiles for select to authenticated using (id = auth.uid());
create policy bfd_profiles_update on public.bfd_profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy bfd_profiles_insert on public.bfd_profiles for insert to authenticated with check (id = auth.uid());
-- payment_events: no policies => only the service role can read/write.

-- ---------------------------------------------------------------- storage
insert into storage.buckets (id, name, public) values ('bfd-contracts','bfd-contracts', false)
  on conflict (id) do nothing;

drop policy if exists "bfd_contracts_owner_all" on storage.objects;
create policy "bfd_contracts_owner_all" on storage.objects for all to authenticated
  using (bucket_id = 'bfd-contracts' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'bfd-contracts' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------- manual plan activation (admin, optional)
-- update public.bfd_profiles set plan = 'growth', plan_status = 'active' where email = 'customer@example.com';

-- ---------------------------------------------------------------- contact form (public insert only)
create table if not exists public.bfd_contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  email text not null check (char_length(email) between 3 and 320),
  company text,
  message text not null check (char_length(message) between 5 and 5000),
  created_at timestamptz not null default now()
);
alter table public.bfd_contact_messages enable row level security;
drop policy if exists bfd_contact_insert on public.bfd_contact_messages;
create policy bfd_contact_insert on public.bfd_contact_messages for insert to anon, authenticated with check (true);
-- No select policy: messages are readable only from the Supabase dashboard / service role.

-- ---------------------------------------------------------------- API grants
-- Newer Supabase projects do not auto-grant new tables to the Data API roles, so grant explicitly.
-- RLS above still restricts every row to its owner.
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on public.bfd_profiles, public.bfd_customers, public.bfd_deals, public.bfd_invoices,
  public.bfd_notifications to authenticated;
-- Usage is append-only for users, so the monthly AI allowance cannot be reset by deleting rows.
grant select, insert on public.bfd_usage_events to authenticated;
grant insert on public.bfd_contact_messages to anon, authenticated;
grant all on public.bfd_profiles, public.bfd_customers, public.bfd_deals, public.bfd_invoices, public.bfd_notifications,
  public.bfd_usage_events, public.bfd_payment_events, public.bfd_contact_messages to service_role;
