-- ============================================================
--  Тайный Санта — схема базы данных для Supabase
--  Запустите этот файл целиком в SQL Editor вашего проекта.
--  Скрипт безопасно запускать повторно (кроме первого create type —
--  он обёрнут в обработку duplicate_object).
-- ============================================================

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
--  Профили участников (видны всем авторизованным)
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  city text check (char_length(city) <= 80),
  about text check (char_length(about) <= 900),
  hobbies text check (char_length(hobbies) <= 300),
  occupation text check (char_length(occupation) <= 120),
  character_traits text check (char_length(character_traits) <= 200),
  favorite_colors text check (char_length(favorite_colors) <= 200),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Для уже существующих проектов: добавить колонку без пересоздания таблицы.
alter table public.profiles add column if not exists avatar_url text;

-- ------------------------------------------------------------
--  Приватные контакты (видны только владельцу и его паре)
-- ------------------------------------------------------------
create table if not exists public.contacts (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  telegram text check (char_length(telegram) <= 80),
  phone text check (char_length(phone) <= 30),
  link text check (char_length(link) <= 200),
  preferred text check (char_length(preferred) <= 40),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------
--  Предложения и отклики
-- ------------------------------------------------------------
do $$
begin
  create type public.offer_status as enum ('open', 'matched', 'cancelled');
exception
  when duplicate_object then null;
end
$$;

create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 3 and 80),
  description text check (char_length(description) <= 800),
  gifts_count integer not null check (gifts_count between 1 and 10),
  budget integer not null check (budget between 100 and 1000000),
  status public.offer_status not null default 'open',
  claimed_count integer not null default 0 check (claimed_count >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.claims (
  id uuid primary key default gen_random_uuid(),
  offer_id uuid not null references public.offers (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  message text check (char_length(message) <= 400),
  created_at timestamptz not null default now(),
  unique (offer_id, user_id)
);

-- ------------------------------------------------------------
--  Состоявшиеся пары (создаются только автоматически)
-- ------------------------------------------------------------
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  offer_id uuid not null references public.offers (id) on delete cascade,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  partner_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (offer_id, partner_id)
);

create index if not exists offers_owner_idx on public.offers (owner_id);
create index if not exists offers_status_idx on public.offers (status);
create index if not exists claims_offer_idx on public.claims (offer_id);
create index if not exists claims_user_idx on public.claims (user_id);
create index if not exists matches_owner_idx on public.matches (owner_id);
create index if not exists matches_partner_idx on public.matches (partner_id);

-- ------------------------------------------------------------
--  updated_at
-- ------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

drop trigger if exists contacts_touch_updated_at on public.contacts;
create trigger contacts_touch_updated_at
  before update on public.contacts
  for each row execute function public.touch_updated_at();

-- ------------------------------------------------------------
--  RLS
-- ------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.contacts enable row level security;
alter table public.offers enable row level security;
alter table public.claims enable row level security;
alter table public.matches enable row level security;

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated
  using (true);

drop policy if exists profiles_insert on public.profiles;
create policy profiles_insert on public.profiles
  for insert to authenticated
  with check (id = (select auth.uid()));

drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Контакты: владелец или участник состоявшейся пары
drop policy if exists contacts_select on public.contacts;
create policy contacts_select on public.contacts
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1
      from public.matches m
      where (m.owner_id = (select auth.uid()) and m.partner_id = contacts.user_id)
         or (m.partner_id = (select auth.uid()) and m.owner_id = contacts.user_id)
    )
  );

drop policy if exists contacts_insert on public.contacts;
create policy contacts_insert on public.contacts
  for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists contacts_update on public.contacts;
create policy contacts_update on public.contacts
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Предложения: видно всем авторизованным, менять может только владелец
drop policy if exists offers_select on public.offers;
create policy offers_select on public.offers
  for select to authenticated
  using (true);

drop policy if exists offers_insert on public.offers;
create policy offers_insert on public.offers
  for insert to authenticated
  with check (owner_id = (select auth.uid()));

-- Отменить можно только своё и только пока оно открыто.
drop policy if exists offers_update on public.offers;
create policy offers_update on public.offers
  for update to authenticated
  using (owner_id = (select auth.uid()) and status = 'open')
  with check (owner_id = (select auth.uid()) and status in ('open', 'cancelled'));

-- Отклики: свои — и все отклики на своё предложение
drop policy if exists claims_select on public.claims;
create policy claims_select on public.claims
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.offers o
      where o.id = claims.offer_id and o.owner_id = (select auth.uid())
    )
  );

-- Вставка откликов — только через функцию claim_offer() ниже.
drop policy if exists claims_delete on public.claims;
create policy claims_delete on public.claims
  for delete to authenticated
  using (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.offers o
      where o.id = claims.offer_id and o.status = 'open'
    )
  );

-- Пары: видны только двум участникам. Создаются автоматически.
drop policy if exists matches_select on public.matches;
create policy matches_select on public.matches
  for select to authenticated
  using (
    owner_id = (select auth.uid())
    or partner_id = (select auth.uid())
  );

-- ------------------------------------------------------------
--  Синхронизация счётчика откликов и создание пары
-- ------------------------------------------------------------
create or replace function public.sync_offer_after_claim()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_offer public.offers%rowtype;
  v_count integer;
  v_status public.offer_status;
begin
  select * into v_offer
    from public.offers
   where id = case when tg_op = 'DELETE' then old.offer_id else new.offer_id end
   for update;

  if not found then
    if tg_op = 'DELETE' then return old; else return new; end if;
  end if;

  select count(*) into v_count
    from public.claims
   where offer_id = v_offer.id;

  v_status := v_offer.status;
  if v_count >= v_offer.gifts_count and v_offer.status = 'open' then
    v_status := 'matched';
  end if;

  update public.offers
     set claimed_count = v_count,
         status = v_status
   where id = v_offer.id;

  if v_count >= v_offer.gifts_count then
    insert into public.matches (offer_id, owner_id, partner_id)
    select v_offer.id, v_offer.owner_id, c.user_id
      from public.claims c
     where c.offer_id = v_offer.id
    on conflict (offer_id, partner_id) do nothing;
  end if;

  if tg_op = 'DELETE' then return old; else return new; end if;
end;
$$;

drop trigger if exists claims_sync_offer on public.claims;
create trigger claims_sync_offer
  after insert or delete on public.claims
  for each row execute function public.sync_offer_after_claim();

-- ------------------------------------------------------------
--  Атомарный отклик на предложение
--  Возвращает: { claim_id, matched }
-- ------------------------------------------------------------
create or replace function public.claim_offer(
  p_offer_id uuid,
  p_message text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_offer public.offers%rowtype;
  v_count integer;
  v_claim_id uuid;
  v_matched boolean;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  if p_message is not null and char_length(p_message) > 400 then
    raise exception 'message_too_long';
  end if;

  select * into v_offer
    from public.offers
   where id = p_offer_id
   for update;

  if not found then
    raise exception 'offer_not_found';
  end if;

  if v_offer.owner_id = v_uid then
    raise exception 'own_offer';
  end if;

  if v_offer.status <> 'open' then
    raise exception 'offer_closed';
  end if;

  if exists (
    select 1 from public.claims
     where offer_id = p_offer_id and user_id = v_uid
  ) then
    raise exception 'already_claimed';
  end if;

  select count(*) into v_count
    from public.claims
   where offer_id = p_offer_id;

  if v_count >= v_offer.gifts_count then
    raise exception 'offer_full';
  end if;

  insert into public.claims (offer_id, user_id, message)
  values (p_offer_id, v_uid, nullif(btrim(p_message), ''))
  returning id into v_claim_id;

  v_matched := (v_count + 1 >= v_offer.gifts_count);

  return jsonb_build_object('claim_id', v_claim_id, 'matched', v_matched);
end;
$$;

revoke all on function public.claim_offer(uuid, text) from public;
grant execute on function public.claim_offer(uuid, text) to authenticated;

-- ------------------------------------------------------------
--  Права доступа для Data API (RLS всё равно ограничивает строки)
-- ------------------------------------------------------------
grant usage on schema public to authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.contacts to authenticated;
grant select, insert, update on public.offers to authenticated;
grant select, delete on public.claims to authenticated;
grant select on public.matches to authenticated;

-- ------------------------------------------------------------
--  Аватары: публичное хранилище, писать может только владелец
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists avatars_public_read on storage.objects;
create policy avatars_public_read on storage.objects
  for select
  using (bucket_id = 'avatars');

drop policy if exists avatars_insert_own on storage.objects;
create policy avatars_insert_own on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists avatars_update_own on storage.objects;
create policy avatars_update_own on storage.objects
  for update to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists avatars_delete_own on storage.objects;
create policy avatars_delete_own on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- ------------------------------------------------------------
--  Готово. Проверка:
--    select * from public.offers;
--    select * from public.matches;
-- ------------------------------------------------------------
