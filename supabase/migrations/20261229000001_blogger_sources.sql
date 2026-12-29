-- Multi-source Blogger integration tables
create table if not exists public.blogger_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  site_url text not null default '',
  feed_url text not null,
  enabled boolean not null default true,
  status text not null default 'untested' check (status in ('connected', 'error', 'disabled', 'untested')),
  last_sync_at timestamptz,
  last_success_at timestamptz,
  last_error text,
  detected_count integer not null default 0,
  imported_count integer not null default 0,
  failed_count integer not null default 0,
  duplicate_count integer not null default 0,
  checkpoint timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.blogger_sync_runs (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.blogger_sources(id) on delete cascade,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running' check (status in ('running', 'success', 'partial', 'failed')),
  detected integer not null default 0,
  imported integer not null default 0,
  duplicates integer not null default 0,
  failed integer not null default 0,
  error text,
  log text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.blogger_imported_posts (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.blogger_sources(id) on delete cascade,
  blogger_post_id text not null,
  post_id uuid references public.posts(id) on delete set null,
  original_url text,
  imported_at timestamptz not null default now(),
  status text not null default 'imported' check (status in ('imported', 'duplicate', 'failed')),
  error text,
  unique (source_id, blogger_post_id)
);

create index if not exists blogger_sync_runs_source_idx on public.blogger_sync_runs (source_id, started_at desc);
create index if not exists blogger_imported_posts_source_idx on public.blogger_imported_posts (source_id);

alter table public.blogger_sources enable row level security;
alter table public.blogger_sync_runs enable row level security;
alter table public.blogger_imported_posts enable row level security;
