-- Site-wide settings (analytics tag, etc.)
create table if not exists public.site_settings (
  id text primary key default 'site',
  ga_measurement_id text,
  updated_at timestamptz not null default now()
);

-- Seed a single row.
insert into public.site_settings (id) values ('site')
on conflict (id) do nothing;

-- RLS: public can read (needed for SSR tag injection), admins can write.
alter table public.site_settings enable row level security;

drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read"
  on public.site_settings for select
  using (true);

drop policy if exists "site_settings_admin_write" on public.site_settings;
create policy "site_settings_admin_write"
  on public.site_settings for all
  using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  )
  with check (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
