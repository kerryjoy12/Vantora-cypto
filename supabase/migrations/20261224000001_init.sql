-- VANTORA initial schema
-- Run this in the Supabase SQL editor, or with: supabase db push
-- The app uses the service role on the server. RLS is on for every table and
-- no public write policies exist, so browser clients cannot change content.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Profiles: one row per login. New users start unapproved and cannot enter.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'writer' check (role in ('admin', 'writer')),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- The trigger deliberately ignores any role or approved value supplied in
-- sign-up metadata. A user can never approve themselves.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role, approved)
  values (
    new.id,
    lower(coalesce(new.email, '')),
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120),
    'writer',
    false
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for users that already exist in this project.
insert into public.profiles (id, email, full_name, role, approved)
select
  u.id,
  lower(coalesce(u.email, '')),
  left(coalesce(u.raw_user_meta_data ->> 'full_name', ''), 120),
  'writer',
  false
from auth.users u
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Content tables
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 60),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.authors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  name text not null check (char_length(trim(name)) between 1 and 100),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  role_title text not null default '',
  bio text not null default '',
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 200),
  youtube_id text not null check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  channel text not null default '',
  description text not null default '',
  duration_label text not null default '',
  featured boolean not null default false,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 3 and 200),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  summary text not null default '',
  body_html text not null default '',
  video_url text not null default '',
  cover_image_url text not null default '',
  cover_image_alt text not null default '',
  category_id uuid not null references public.categories(id) on delete restrict,
  author_id uuid not null references public.authors(id) on delete restrict,
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published')),
  featured boolean not null default false,
  sponsored boolean not null default false,
  sponsor_name text not null default '',
  published_at timestamptz,
  scheduled_for timestamptz,
  reading_minutes integer not null default 1 check (reading_minutes between 1 and 120),
  seo_title text not null default '',
  seo_description text not null default '',
  coin_tags text[] not null default '{}',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint posts_published_needs_date check (status <> 'published' or published_at is not null),
  constraint posts_scheduled_needs_date check (status <> 'scheduled' or scheduled_for is not null),
  constraint posts_sponsor_needs_name check (not sponsored or char_length(trim(sponsor_name)) > 0)
);

create index if not exists posts_publication_idx on public.posts (status, published_at desc);
create index if not exists posts_featured_idx on public.posts (featured) where status = 'published';
create index if not exists posts_category_idx on public.posts (category_id);
create index if not exists posts_author_idx on public.posts (author_id);
create index if not exists posts_created_by_idx on public.posts (created_by);
create index if not exists posts_scheduled_idx on public.posts (scheduled_for) where status = 'scheduled';
create index if not exists videos_published_idx on public.videos (published_at desc);

create table if not exists public.post_views (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  viewed_at timestamptz not null default now()
);

create index if not exists post_views_post_idx on public.post_views (post_id);
create index if not exists post_views_viewed_idx on public.post_views (viewed_at desc);

alter table public.post_views enable row level security;

create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;
alter table public.authors enable row level security;
alter table public.videos enable row level security;
alter table public.posts enable row level security;
alter table public.subscribers enable row level security;

-- No SELECT / INSERT / UPDATE / DELETE policies are created on purpose.
-- The Next.js server uses the service role key for database work after it
-- has checked the signed-in user and their role. The service role is never
-- sent to the browser.

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists posts_touch_updated_at on public.posts;
create trigger posts_touch_updated_at
  before update on public.posts
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Storage: public read bucket for cover images. Uploads go through the server.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  6291456,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Anyone may view images from the public bucket. No browser write policy is
-- added: only the server (service role) uploads files.
drop policy if exists "Public media is readable" on storage.objects;
create policy "Public media is readable"
  on storage.objects for select
  using (bucket_id = 'media');
