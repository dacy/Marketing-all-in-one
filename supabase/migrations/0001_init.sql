-- =============================================================================
-- GTM Studio — initial schema
-- Multi-tenant: every user-owned row carries user_id and is gated by RLS so
-- auth.uid() is the only id that can read or write its own data.
-- Public learning content (courses, articles, podcasts) is readable by any
-- authenticated user but write-locked.
-- =============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- profiles: 1:1 with auth.users, holds display info + workspace defaults
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  brand_voice text,
  industry text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- Auto-create a profile row when a new user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- social_accounts: each user can connect many platforms
-- ---------------------------------------------------------------------------
create type social_platform as enum ('linkedin', 'instagram', 'facebook', 'twitter', 'tiktok', 'youtube');

create table if not exists public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  platform social_platform not null,
  account_name text not null,
  account_handle text,
  access_token text,
  refresh_token text,
  token_expires_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  connected_at timestamptz not null default now(),
  unique (user_id, platform, account_handle)
);

alter table public.social_accounts enable row level security;

create policy "social_accounts_owner_all" on public.social_accounts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists social_accounts_user_idx on public.social_accounts (user_id);

-- ---------------------------------------------------------------------------
-- generated_content: every AI-generated post/image/article is logged
-- ---------------------------------------------------------------------------
create type content_kind as enum ('post', 'image', 'article');

create table if not exists public.generated_content (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind content_kind not null,
  prompt text not null,
  body text,
  image_url text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.generated_content enable row level security;

create policy "generated_content_owner_all" on public.generated_content
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists generated_content_user_idx on public.generated_content (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- scheduled_posts: queued or published posts, fanned out to N platforms
-- ---------------------------------------------------------------------------
create type post_status as enum ('draft', 'scheduled', 'publishing', 'published', 'failed');

create table if not exists public.scheduled_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  image_url text,
  platforms social_platform[] not null default '{}',
  scheduled_at timestamptz not null,
  status post_status not null default 'scheduled',
  publish_results jsonb not null default '{}'::jsonb,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.scheduled_posts enable row level security;

create policy "scheduled_posts_owner_all" on public.scheduled_posts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists scheduled_posts_due_idx
  on public.scheduled_posts (scheduled_at) where status = 'scheduled';
create index if not exists scheduled_posts_user_idx
  on public.scheduled_posts (user_id, scheduled_at desc);

-- ---------------------------------------------------------------------------
-- Learning resources: courses, lessons, articles, podcasts
-- These rows are public-read for any authenticated user.
-- ---------------------------------------------------------------------------
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  summary text not null,
  level text not null default 'beginner',
  cover_url text,
  duration_minutes int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  position int not null,
  title text not null,
  body text not null,
  video_url text,
  unique (course_id, position)
);

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text not null,
  body text not null,
  author text not null,
  cover_url text,
  read_minutes int not null default 5,
  tags text[] not null default '{}',
  published_at timestamptz not null default now()
);

create table if not exists public.podcasts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null,
  host text not null,
  cover_url text,
  duration_minutes int not null default 30,
  audio_url text,
  episode_number int not null default 1,
  published_at timestamptz not null default now()
);

alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.articles enable row level security;
alter table public.podcasts enable row level security;

create policy "courses_read_all" on public.courses
  for select using (true);
create policy "lessons_read_all" on public.lessons
  for select using (true);
create policy "articles_read_all" on public.articles
  for select using (true);
create policy "podcasts_read_all" on public.podcasts
  for select using (true);

-- ---------------------------------------------------------------------------
-- Per-user lesson progress
-- ---------------------------------------------------------------------------
create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

alter table public.lesson_progress enable row level security;

create policy "lesson_progress_owner_all" on public.lesson_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
