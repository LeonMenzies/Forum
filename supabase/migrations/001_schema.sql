-- ============================================================
-- BuildLog — full schema
-- Run once against a fresh Supabase project
-- ============================================================

-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";   -- fuzzy search on titles/tags

-- ============================================================
-- ENUMS
-- ============================================================

create type billing_model       as enum ('paid', 'revenue_share');
create type tenant_visibility   as enum ('public', 'invite_only');
create type sso_provider        as enum ('google', 'discord', 'strava', 'apple');
create type build_category      as enum ('bike', 'car', 'moto', '3d_print', 'electronics', 'other');
create type build_visibility    as enum ('public', 'private', 'unlisted');
create type build_status        as enum ('active', 'complete', 'abandoned');
create type member_role         as enum ('owner', 'admin', 'member');

-- ============================================================
-- USER PROFILES
-- One row per auth.users entry, created via trigger
-- ============================================================

create table user_profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  email           text not null,
  display_name    text,
  avatar_url      text,
  bio             text,
  strava_connected      boolean not null default false,
  strava_athlete_id     text,
  created_at      timestamptz not null default now()
);

-- Auto-create profile on sign-up
create or replace function handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into user_profiles (id, email, display_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ============================================================
-- TENANTS
-- ============================================================

create table tenants (
  id                uuid primary key default uuid_generate_v4(),
  slug              text not null unique,
  name              text not null,
  description       text,
  logo_url          text,
  cover_image_url   text,
  primary_color     text not null default '#16a34a',
  secondary_color   text not null default '#15803d',
  custom_domain     text unique,
  owner_user_id     uuid not null references user_profiles(id),
  billing_model     billing_model not null default 'paid',
  visibility        tenant_visibility not null default 'public',
  enabled_sso       sso_provider[] not null default '{}',
  enabled_categories build_category[] not null default '{bike,other}',
  created_at        timestamptz not null default now()
);

create index tenants_slug_idx on tenants(slug);
create index tenants_custom_domain_idx on tenants(custom_domain) where custom_domain is not null;

-- ============================================================
-- TENANT MEMBERS
-- ============================================================

create table tenant_members (
  id          uuid primary key default uuid_generate_v4(),
  tenant_id   uuid not null references tenants(id) on delete cascade,
  user_id     uuid not null references user_profiles(id) on delete cascade,
  role        member_role not null default 'member',
  joined_at   timestamptz not null default now(),
  unique(tenant_id, user_id)
);

create index tenant_members_tenant_idx on tenant_members(tenant_id);
create index tenant_members_user_idx   on tenant_members(user_id);

-- ============================================================
-- BUILDS
-- ============================================================

create table builds (
  id                uuid primary key default uuid_generate_v4(),
  tenant_id         uuid not null references tenants(id) on delete cascade,
  user_id           uuid not null references user_profiles(id) on delete cascade,
  title             text not null,
  slug              text not null,
  description       text,
  category          build_category not null,
  visibility        build_visibility not null default 'public',
  cover_image_url   text,
  status            build_status not null default 'active',
  view_count        integer not null default 0,
  entry_count       integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  last_entry_at     timestamptz,
  unique(tenant_id, slug)
);

create index builds_tenant_idx        on builds(tenant_id);
create index builds_user_idx          on builds(user_id);
create index builds_slug_idx          on builds(tenant_id, slug);
create index builds_visibility_idx    on builds(visibility);
create index builds_category_idx      on builds(category);
create index builds_last_entry_idx    on builds(last_entry_at desc nulls last);
create index builds_title_trgm_idx    on builds using gin(title gin_trgm_ops);

-- ============================================================
-- BUILD TAGS
-- ============================================================

create table build_tags (
  id        uuid primary key default uuid_generate_v4(),
  build_id  uuid not null references builds(id) on delete cascade,
  tag       text not null,
  unique(build_id, tag)
);

create index build_tags_build_idx on build_tags(build_id);
create index build_tags_tag_idx   on build_tags(tag);

-- ============================================================
-- BUILD ENTRIES
-- ============================================================

create table build_entries (
  id          uuid primary key default uuid_generate_v4(),
  build_id    uuid not null references builds(id) on delete cascade,
  title       text not null,
  body        text,
  entry_date  date not null default current_date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index build_entries_build_idx  on build_entries(build_id);
create index build_entries_date_idx   on build_entries(entry_date desc);

-- Update build counters + last_entry_at when entries change
create or replace function sync_build_entry_count()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update builds
  set
    entry_count   = (select count(*) from build_entries where build_id = coalesce(new.build_id, old.build_id)),
    last_entry_at = (select max(created_at) from build_entries where build_id = coalesce(new.build_id, old.build_id)),
    updated_at    = now()
  where id = coalesce(new.build_id, old.build_id);
  return coalesce(new, old);
end;
$$;

create trigger on_entry_change
  after insert or update or delete on build_entries
  for each row execute procedure sync_build_entry_count();

-- ============================================================
-- BUILD ENTRY PHOTOS
-- ============================================================

create table build_entry_photos (
  id            uuid primary key default uuid_generate_v4(),
  entry_id      uuid not null references build_entries(id) on delete cascade,
  storage_url   text not null,
  storage_path  text not null,
  width         integer not null,
  height        integer not null,
  caption       text,
  sort_order    integer not null default 0,
  blurhash      text
);

create index build_entry_photos_entry_idx on build_entry_photos(entry_id);
create index build_entry_photos_order_idx on build_entry_photos(entry_id, sort_order);

-- ============================================================
-- UPDATED_AT triggers
-- ============================================================

create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger builds_updated_at
  before update on builds
  for each row execute procedure set_updated_at();

create trigger build_entries_updated_at
  before update on build_entries
  for each row execute procedure set_updated_at();

-- ============================================================
-- VIEW COUNT helper (called from server action, bypasses RLS)
-- ============================================================

create or replace function increment_view_count(build_id uuid)
returns void language sql security definer set search_path = public as $$
  update builds set view_count = view_count + 1 where id = build_id;
$$;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table user_profiles    enable row level security;
alter table tenants          enable row level security;
alter table tenant_members   enable row level security;
alter table builds           enable row level security;
alter table build_tags       enable row level security;
alter table build_entries    enable row level security;
alter table build_entry_photos enable row level security;

-- user_profiles: anyone can read; only owner can update
create policy "profiles_read"   on user_profiles for select using (true);
create policy "profiles_update" on user_profiles for update using (auth.uid() = id);

-- tenants: public tenants are readable by all; only owner can modify
create policy "tenants_read"    on tenants for select using (visibility = 'public' or owner_user_id = auth.uid());
create policy "tenants_insert"  on tenants for insert with check (owner_user_id = auth.uid());
create policy "tenants_update"  on tenants for update using (owner_user_id = auth.uid());
create policy "tenants_delete"  on tenants for delete using (owner_user_id = auth.uid());

-- tenant_members: members can see fellow members; admins/owners can manage
create policy "members_read"    on tenant_members for select using (
  exists (select 1 from tenant_members tm where tm.tenant_id = tenant_members.tenant_id and tm.user_id = auth.uid())
  or exists (select 1 from tenants t where t.id = tenant_members.tenant_id and t.visibility = 'public')
);
create policy "members_insert"  on tenant_members for insert with check (
  exists (select 1 from tenants t where t.id = tenant_id and t.owner_user_id = auth.uid())
  or exists (select 1 from tenant_members tm where tm.tenant_id = tenant_id and tm.user_id = auth.uid() and tm.role in ('owner','admin'))
  or user_id = auth.uid()  -- self-join
);
create policy "members_delete"  on tenant_members for delete using (
  user_id = auth.uid()
  or exists (select 1 from tenants t where t.id = tenant_id and t.owner_user_id = auth.uid())
);

-- builds: public builds readable by all; private builds by owner only; insert/update by owner
create policy "builds_read"     on builds for select using (
  visibility = 'public'
  or user_id = auth.uid()
  or (visibility = 'unlisted')  -- accessible if you have the link (no auth check)
);
create policy "builds_insert"   on builds for insert with check (user_id = auth.uid());
create policy "builds_update"   on builds for update using (user_id = auth.uid());
create policy "builds_delete"   on builds for delete using (user_id = auth.uid());

-- build_tags: follow parent build visibility
create policy "tags_read"       on build_tags for select using (
  exists (select 1 from builds b where b.id = build_id and (b.visibility in ('public','unlisted') or b.user_id = auth.uid()))
);
create policy "tags_insert"     on build_tags for insert with check (
  exists (select 1 from builds b where b.id = build_id and b.user_id = auth.uid())
);
create policy "tags_delete"     on build_tags for delete using (
  exists (select 1 from builds b where b.id = build_id and b.user_id = auth.uid())
);

-- build_entries: follow parent build visibility
create policy "entries_read"    on build_entries for select using (
  exists (select 1 from builds b where b.id = build_id and (b.visibility in ('public','unlisted') or b.user_id = auth.uid()))
);
create policy "entries_insert"  on build_entries for insert with check (
  exists (select 1 from builds b where b.id = build_id and b.user_id = auth.uid())
);
create policy "entries_update"  on build_entries for update using (
  exists (select 1 from builds b where b.id = build_id and b.user_id = auth.uid())
);
create policy "entries_delete"  on build_entries for delete using (
  exists (select 1 from builds b where b.id = build_id and b.user_id = auth.uid())
);

-- build_entry_photos: follow parent entry → build visibility
create policy "photos_read"     on build_entry_photos for select using (
  exists (
    select 1 from build_entries e
    join builds b on b.id = e.build_id
    where e.id = entry_id and (b.visibility in ('public','unlisted') or b.user_id = auth.uid())
  )
);
create policy "photos_insert"   on build_entry_photos for insert with check (
  exists (
    select 1 from build_entries e
    join builds b on b.id = e.build_id
    where e.id = entry_id and b.user_id = auth.uid()
  )
);
create policy "photos_delete"   on build_entry_photos for delete using (
  exists (
    select 1 from build_entries e
    join builds b on b.id = e.build_id
    where e.id = entry_id and b.user_id = auth.uid()
  )
);

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================

insert into storage.buckets (id, name, public)
values ('build-photos', 'build-photos', true)
on conflict (id) do nothing;

-- Anyone can read photos; only authenticated users can upload
create policy "photos_storage_read"
  on storage.objects for select
  using (bucket_id = 'build-photos');

create policy "photos_storage_insert"
  on storage.objects for insert
  with check (bucket_id = 'build-photos' and auth.role() = 'authenticated');

create policy "photos_storage_delete"
  on storage.objects for delete
  using (bucket_id = 'build-photos' and auth.uid()::text = (storage.foldername(name))[1]);
