-- BreatheWise PostgreSQL / Supabase Schema
-- Minimal personal data collection with Row-Level Security (RLS)

create extension if not exists "pgcrypto";

-- 1. Users (linked to Supabase Auth when enabled)
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  created_at timestamptz not null default now()
);

-- 2. User Preferences & Lifestyle Context
create table if not exists public.user_preferences (
  user_id text primary key,
  location_name text not null,
  latitude double precision,
  longitude double precision,
  profile_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3. Planned Activities (for What-If & routine tracking)
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.user_preferences(user_id) on delete cascade,
  title text not null,
  planned_time text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  transport_mode text not null,
  created_at timestamptz not null default now()
);

-- 4. Daily Plans
create table if not exists public.daily_plans (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.user_preferences(user_id) on delete cascade,
  plan_date date not null default current_date,
  aqi_snapshot integer,
  summary text not null,
  generated_by text not null,
  created_at timestamptz not null default now()
);

-- 5. Recommendations
create table if not exists public.recommendations (
  id uuid primary key default gen_random_uuid(),
  daily_plan_id uuid not null references public.daily_plans(id) on delete cascade,
  category text not null check (category in ('CHANGE', 'AVOID', 'KEEP')),
  domain text not null check (domain in ('activity', 'commute', 'errand', 'home')),
  action_text text not null,
  reason text not null,
  priority text not null check (priority in ('high', 'medium', 'low')),
  source_type text not null check (source_type in ('rules_based', 'environmentally_informed', 'ai_personalized'))
);

-- 6. Habit Completions
create table if not exists public.habit_completions (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.user_preferences(user_id) on delete cascade,
  action_id text not null,
  action_title text not null,
  category text not null check (category in ('CHANGE', 'AVOID', 'KEEP')),
  completed boolean not null default false,
  completed_date date not null default current_date,
  updated_at timestamptz not null default now(),
  unique (user_id, action_id, completed_date)
);

-- 7. Community Challenges
create table if not exists public.community_challenges (
  id text primary key,
  title text not null,
  description text not null,
  category text not null,
  target_actions integer not null,
  badge text not null,
  created_at timestamptz not null default now()
);

-- 8. Challenge Participation
create table if not exists public.challenge_participation (
  id uuid primary key default gen_random_uuid(),
  challenge_id text not null references public.community_challenges(id) on delete cascade,
  user_id text not null references public.user_preferences(user_id) on delete cascade,
  actions_logged integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (challenge_id, user_id)
);

-- 9. Weekly Insights
create table if not exists public.weekly_insights (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.user_preferences(user_id) on delete cascade,
  week_start date not null,
  activities_modified integer not null default 0,
  actions_completed integer not null default 0,
  most_common_condition text,
  created_at timestamptz not null default now(),
  unique (user_id, week_start)
);

-- Enable Row Level Security
alter table public.user_preferences enable row level security;
alter table public.activities enable row level security;
alter table public.daily_plans enable row level security;
alter table public.recommendations enable row level security;
alter table public.habit_completions enable row level security;
alter table public.community_challenges enable row level security;
alter table public.challenge_participation enable row level security;
alter table public.weekly_insights enable row level security;

-- Example RLS Policies (for authenticated users matching auth.uid()::text)
create policy "Users manage own preferences"
  on public.user_preferences for all
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);

create policy "Users manage own habit completions"
  on public.habit_completions for all
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);

create policy "Anyone can read community challenges"
  on public.community_challenges for select
  using (true);

create policy "Users manage own challenge participation"
  on public.challenge_participation for all
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);
