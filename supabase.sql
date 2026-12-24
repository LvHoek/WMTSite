-- WMTforum database setup
-- Matches the current frontend (profiles, categories, topics, posts).
-- Run only on a NEW, empty Supabase project.
-- Anonymous sign-ins must be enabled in Authentication > Sign In / Providers.

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(btrim(nickname)) between 3 and 24),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 days')
);
create unique index profiles_nickname_unique on public.profiles (lower(nickname));

create or replace function public.set_temporary_profile_expiry()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.user_id := auth.uid();
  new.created_at := now();
  new.expires_at := now() + interval '30 days';
  return new;
end;
$$;
create trigger set_profile_expiry
before insert on public.profiles
for each row execute function public.set_temporary_profile_expiry();

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.topics (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id),
  author_id uuid not null references public.profiles(user_id),
  title text not null check (char_length(btrim(title)) between 3 and 120),
  created_at timestamptz not null default now(),
  is_locked boolean not null default false
);
create index topics_category_created on public.topics(category_id, created_at desc);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  author_id uuid not null references public.profiles(user_id),
  body text not null check (char_length(btrim(body)) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index posts_topic_created on public.posts(topic_id, created_at);

insert into public.categories (name, slug, description, sort_order) values
  ('Algemeen', 'algemeen', 'Algemene gesprekken', 1),
  ('Onzin & slap geouwehoer', 'onzin', 'Voor alles en niets', 2),
  ('Muziek', 'muziek', 'Muziek en bands', 3),
  ('Uitgaan', 'uitgaan', 'Feestjes en afspraken', 4),
  ('Foto''s', 'fotos', 'Foto''s en herinneringen', 5),
  ('Carnaval', 'carnaval', 'Carnaval en LLB', 6);

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.topics enable row level security;
alter table public.posts enable row level security;

revoke all on public.profiles from anon, authenticated;
revoke all on public.categories from anon, authenticated;
revoke all on public.topics from anon, authenticated;
revoke all on public.posts from anon, authenticated;

grant select on public.profiles to anon, authenticated;
grant select on public.categories to anon, authenticated;
grant select on public.topics to anon, authenticated;
grant select on public.posts to anon, authenticated;
grant insert on public.profiles to authenticated;
grant insert on public.topics to authenticated;
grant insert on public.posts to authenticated;

create policy "Public can read profiles" on public.profiles
for select to anon, authenticated using (true);
create policy "Public can read categories" on public.categories
for select to anon, authenticated using (is_active = true);
create policy "Public can read topics" on public.topics
for select to anon, authenticated using (true);
create policy "Public can read posts" on public.posts
for select to anon, authenticated using (true);

create policy "Temporary users can create own profile" on public.profiles
for insert to authenticated
with check (
  user_id = (select auth.uid())
  and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false)
);

create policy "Temporary users can create topics" on public.topics
for insert to authenticated
with check (
  author_id = (select auth.uid())
  and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false)
  and exists (
    select 1 from public.profiles p
    where p.user_id = (select auth.uid()) and p.expires_at > now()
  )
  and exists (
    select 1 from public.categories c
    where c.id = category_id and c.is_active = true
  )
);

create policy "Temporary users can create posts" on public.posts
for insert to authenticated
with check (
  author_id = (select auth.uid())
  and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false)
  and exists (
    select 1 from public.profiles p
    where p.user_id = (select auth.uid()) and p.expires_at > now()
  )
  and exists (
    select 1 from public.topics t
    where t.id = topic_id and t.is_locked = false
  )
);
