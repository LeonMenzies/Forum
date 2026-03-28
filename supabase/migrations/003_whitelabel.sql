-- ============================================================
-- BuildLog — white-label enhancements
-- Adds account types, viewer scoping, and expanded theming
-- ============================================================

-- ============================================================
-- ENUMS
-- ============================================================

create type account_type as enum ('owner', 'viewer');
create type font_family  as enum ('system', 'humanist', 'geometric', 'serif', 'mono');
create type border_radius_size as enum ('none', 'sm', 'md', 'lg', 'xl', 'full');

-- ============================================================
-- USER PROFILES — account type + viewer scoping
-- ============================================================

alter table user_profiles
  add column account_type    account_type not null default 'owner',
  add column parent_tenant_id uuid references tenants(id) on delete set null;

create index user_profiles_parent_tenant_idx on user_profiles(parent_tenant_id)
  where parent_tenant_id is not null;

-- ============================================================
-- TENANTS — expanded theming
-- ============================================================

alter table tenants
  add column font_family    font_family not null default 'system',
  add column border_radius  border_radius_size not null default 'md';

-- ============================================================
-- ROW LEVEL SECURITY additions
-- ============================================================

-- Viewers can read builds in their parent tenant even if invite_only
create policy "builds_viewer_read" on builds for select using (
  exists (
    select 1 from user_profiles up
    where up.id = auth.uid()
      and up.account_type = 'viewer'
      and up.parent_tenant_id = builds.tenant_id
  )
);

-- Viewers can read tenant info for their parent tenant
create policy "tenants_viewer_read" on tenants for select using (
  exists (
    select 1 from user_profiles up
    where up.id = auth.uid()
      and up.account_type = 'viewer'
      and up.parent_tenant_id = tenants.id
  )
);
