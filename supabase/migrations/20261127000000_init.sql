-- XADICHA AI website — boshlang'ich sxema
-- Barcha jadvallarda Row Level Security yoqilgan. Service-role kaliti faqat serverda.

create extension if not exists pgcrypto;

-- ───────────────────────── Umumiy funksiyalar ─────────────────────────
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ───────────────────────── profiles ─────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text check (char_length(full_name) <= 100),
  preferred_locale text not null default 'uz' check (preferred_locale in ('uz', 'ru', 'en')),
  role text not null default 'user' check (role in ('user', 'support', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_role_idx on public.profiles (role) where role <> 'user';
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Rol tekshiruvi funksiyalari (security definer: RLS rekursiyasidan qochish uchun)
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'support'));
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.is_staff() from public;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.is_staff() to anon, authenticated;

-- Yangi foydalanuvchi → profil
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, preferred_locale)
  values (
    new.id,
    new.email,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 100),
    case when new.raw_user_meta_data ->> 'preferred_locale' in ('uz', 'ru', 'en')
         then new.raw_user_meta_data ->> 'preferred_locale' else 'uz' end
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Oddiy foydalanuvchi o'z rolini yoki emailini o'zgartira olmaydi
create or replace function public.protect_profile_columns() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (new.role is distinct from old.role or new.email is distinct from old.email)
     and auth.uid() is not null                       -- SQL muharriri / migratsiya (JWT yo'q) — ishonchli
     and not public.is_admin()
     and coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'forbidden: role/email change';
  end if;
  if new.role is distinct from old.role and new.id = auth.uid() then
    raise exception 'forbidden: cannot change own role';
  end if;
  return new;
end $$;

create trigger profiles_protect before update on public.profiles
  for each row execute function public.protect_profile_columns();

alter table public.profiles enable row level security;
create policy "profiles: o'zini o'qish" on public.profiles for select using (id = auth.uid() or public.is_staff());
create policy "profiles: o'zini yangilash" on public.profiles for update using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- ───────────────────────── plans ─────────────────────────
create table public.plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[a-z0-9-]{2,32}$'),
  name text not null,
  description jsonb not null default '{}'::jsonb,
  -- NULL = narx e'lon qilinmagan
  price_monthly numeric(10, 2) check (price_monthly is null or price_monthly >= 0),
  currency text check (currency is null or currency ~ '^[A-Z]{3}$'),
  availability text not null default 'coming-soon' check (availability in ('available', 'coming-soon')),
  features jsonb not null default '[]'::jsonb,
  limits jsonb not null default '{}'::jsonb,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint plans_price_needs_currency check (price_monthly is null or price_monthly = 0 or currency is not null)
);
create trigger plans_updated_at before update on public.plans for each row execute function public.set_updated_at();
alter table public.plans enable row level security;
create policy "plans: faol tariflarni hamma o'qiydi" on public.plans for select using (is_active or public.is_admin());
create policy "plans: admin boshqaradi" on public.plans for all using (public.is_admin()) with check (public.is_admin());

-- ───────────────────────── subscriptions ─────────────────────────
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan_id uuid not null references public.plans (id),
  status text not null check (status in ('trialing', 'active', 'past_due', 'canceled', 'expired')),
  provider text,              -- to'lov provayderi (kelajakda: stripe, payme, click ...)
  provider_ref text,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_ref)
);
create index subscriptions_user_idx on public.subscriptions (user_id, status);
create trigger subscriptions_updated_at before update on public.subscriptions for each row execute function public.set_updated_at();
alter table public.subscriptions enable row level security;
create policy "subscriptions: o'zini o'qish" on public.subscriptions for select using (user_id = auth.uid() or public.is_staff());
create policy "subscriptions: admin boshqaradi" on public.subscriptions for all using (public.is_admin()) with check (public.is_admin());

-- ───────────────────────── licenses ─────────────────────────
create table public.licenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan_id uuid references public.plans (id),
  -- To'liq kalit saqlanmaydi: faqat xesh va oxirgi 4 belgi
  key_hash text not null unique,
  key_hint text not null check (char_length(key_hint) = 4),
  status text not null default 'active' check (status in ('active', 'revoked', 'expired')),
  seats int not null default 1 check (seats between 1 and 1000),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
create index licenses_user_idx on public.licenses (user_id);
alter table public.licenses enable row level security;
create policy "licenses: o'zini o'qish" on public.licenses for select using (user_id = auth.uid() or public.is_staff());
create policy "licenses: admin boshqaradi" on public.licenses for all using (public.is_admin()) with check (public.is_admin());

-- ───────────────────────── registered_devices ─────────────────────────
create table public.registered_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  platform text not null check (platform in ('macos', 'windows')),
  arch text check (arch in ('arm64', 'x64')),
  app_version text check (char_length(app_version) <= 40),
  device_fingerprint_hash text not null,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, device_fingerprint_hash)
);
create index devices_user_idx on public.registered_devices (user_id, last_seen_at desc);
alter table public.registered_devices enable row level security;
create policy "devices: o'zini o'qish" on public.registered_devices for select using (user_id = auth.uid() or public.is_staff());
create policy "devices: o'zini o'chirish" on public.registered_devices for delete using (user_id = auth.uid() or public.is_admin());
-- Qo'shish/yangilash faqat server (service role) orqali — desktop sinxronizatsiyasi tayyor bo'lganda.

-- ───────────────────────── support_tickets ─────────────────────────
create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  type text not null check (type in ('question', 'bug', 'feature', 'other')),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) <= 254 and email like '%@%'),
  subject text not null check (char_length(subject) between 3 and 150),
  message text not null check (char_length(message) between 10 and 5000),
  platform text check (platform in ('macos', 'windows', 'other')),
  app_version text check (char_length(app_version) <= 40),
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tickets_user_idx on public.support_tickets (user_id, created_at desc);
create index tickets_status_idx on public.support_tickets (status, created_at desc);
create index tickets_ip_idx on public.support_tickets (ip_hash, created_at desc);
create trigger tickets_updated_at before update on public.support_tickets for each row execute function public.set_updated_at();

-- DB darajasidagi rate limit: bitta IP xeshidan soatiga 5 tadan ortiq murojaat yo'q
create or replace function public.tickets_rate_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.ip_hash is not null and (
    select count(*) from public.support_tickets
    where ip_hash = new.ip_hash and created_at > now() - interval '1 hour'
  ) >= 5 then
    raise exception 'rate_limit';
  end if;
  return new;
end $$;
create trigger tickets_rate_limit before insert on public.support_tickets
  for each row execute function public.tickets_rate_limit();

alter table public.support_tickets enable row level security;
create policy "tickets: o'zini o'qish" on public.support_tickets for select using (user_id = auth.uid() or public.is_staff());
create policy "tickets: xodim yangilaydi" on public.support_tickets for update using (public.is_staff()) with check (public.is_staff());
-- Yangi murojaat faqat server action orqali (service role, validatsiya + rate limit) yoziladi.

-- ───────────────────────── support_messages ─────────────────────────
create table public.support_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets (id) on delete cascade,
  author_id uuid references public.profiles (id) on delete set null,
  body text not null check (char_length(body) between 2 and 5000),
  is_staff boolean not null default false,
  created_at timestamptz not null default now()
);
create index messages_ticket_idx on public.support_messages (ticket_id, created_at);
alter table public.support_messages enable row level security;
create policy "messages: o'qish" on public.support_messages for select using (
  public.is_staff() or exists (select 1 from public.support_tickets t where t.id = ticket_id and t.user_id = auth.uid())
);
create policy "messages: foydalanuvchi o'z murojaatiga yozadi" on public.support_messages for insert with check (
  author_id = auth.uid() and is_staff = false
  and exists (select 1 from public.support_tickets t where t.id = ticket_id and t.user_id = auth.uid() and t.status <> 'closed')
);
create policy "messages: xodim yozadi" on public.support_messages for insert with check (
  public.is_staff() and author_id = auth.uid()
);

-- ───────────────────────── feature_requests ─────────────────────────
create table public.feature_requests (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 150),
  description text check (char_length(description) <= 5000),
  status text not null default 'under_review' check (status in ('under_review', 'planned', 'in_progress', 'done', 'declined')),
  source_ticket_id uuid references public.support_tickets (id) on delete set null,
  votes int not null default 0 check (votes >= 0),
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index feature_requests_status_idx on public.feature_requests (status);
create trigger feature_requests_updated_at before update on public.feature_requests for each row execute function public.set_updated_at();
alter table public.feature_requests enable row level security;
create policy "feature_requests: ommaviylarni hamma o'qiydi" on public.feature_requests for select using (is_public or public.is_staff());
create policy "feature_requests: xodim boshqaradi" on public.feature_requests for all using (public.is_staff()) with check (public.is_staff());

-- ───────────────────────── download_events ─────────────────────────
create table public.download_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  release_version text not null check (char_length(release_version) <= 40),
  asset_name text not null check (char_length(asset_name) <= 255),
  platform text,
  arch text,
  created_at timestamptz not null default now()
);
create index downloads_user_idx on public.download_events (user_id, created_at desc);
alter table public.download_events enable row level security;
create policy "downloads: o'zini o'qish" on public.download_events for select using (user_id = auth.uid() or public.is_staff());
create policy "downloads: o'ziga yozish" on public.download_events for insert with check (user_id = auth.uid());

-- ───────────────────────── audit_logs ─────────────────────────
create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null check (char_length(action) <= 80),
  target text check (char_length(target) <= 200),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_created_idx on public.audit_logs (created_at desc);
create index audit_actor_idx on public.audit_logs (actor_id, created_at desc);
alter table public.audit_logs enable row level security;
create policy "audit: admin o'qiydi" on public.audit_logs for select using (public.is_admin());
create policy "audit: xodim o'z amalini yozadi" on public.audit_logs for insert with check (public.is_staff() and actor_id = auth.uid());
-- Audit yozuvlari o'zgartirilmaydi va o'chirilmaydi (update/delete siyosati yo'q).
