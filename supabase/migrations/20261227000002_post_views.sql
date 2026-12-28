-- Post view log used to rank "Top stories" by views in the last 3 days.
create table if not exists public.post_views (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  viewed_at timestamptz not null default now()
);

create index if not exists post_views_post_idx on public.post_views (post_id);
create index if not exists post_views_viewed_idx on public.post_views (viewed_at desc);

alter table public.post_views enable row level security;
