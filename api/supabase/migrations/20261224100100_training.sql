-- Training. Private to its owner, except the shared exercise catalogue and published routines.

-- The app names a live workout before saving it, so (user, id) is the key: sending it twice can't duplicate it.
create table public.journal_entries (
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  id text not null default gen_random_uuid()::text check (char_length(id) between 1 and 64),
  date date not null,
  sport public.sport not null,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  duration_min numeric check (duration_min >= 0),
  distance_km numeric check (distance_km >= 0),
  volume_kg numeric check (volume_kg >= 0),
  mood text check (mood in ('energized', 'focused', 'tired', 'happy', 'sore', 'proud')),
  rpe numeric check (rpe between 1 and 10),
  notes text check (char_length(notes) <= 10000),
  source text not null default 'manual' check (source in ('live', 'manual')),
  gps text check (gps in ('device', 'synthetic')),
  elapsed_sec integer check (elapsed_sec > 0),
  video boolean not null default false,
  -- No foreign key on purpose: a routine deleted on another device must never block saving a workout.
  template_id uuid,
  started_at timestamptz,
  ended_at timestamptz,
  -- Logged exercises with their sets, a snapshot (shared/types SessionExercise[]).
  exercises jsonb check (jsonb_typeof(exercises) = 'array' and octet_length(exercises::text) <= 500000),
  satisfaction smallint check (satisfaction between 1 and 5),
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);
create index on public.journal_entries (user_id, date desc);

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  type text not null check (type in ('weekly', 'load')),
  target numeric not null check (target > 0 and target <= 2000),
  exercise text check (char_length(btrim(exercise)) between 1 and 100),
  start_date date not null,
  check (type <> 'load' or exercise is not null),
  check (type <> 'weekly' or target = trunc(target))
);
create unique index one_weekly_goal on public.goals (user_id) where type = 'weekly';
create unique index one_load_goal_per_exercise on public.goals (user_id, lower(btrim(exercise))) where type = 'load';

-- Routines an athlete published for everyone.
create table public.public_routines (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null default auth.uid() references public.profiles on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 60),
  sport public.sport not null,
  duration_min integer not null check (duration_min between 1 and 600),
  exercises jsonb not null check (jsonb_typeof(exercises) = 'array' and octet_length(exercises::text) <= 100000),
  level text not null default 'All levels' check (level in ('Beginner', 'Intermediate', 'Advanced', 'All levels')),
  description text not null default '' check (char_length(description) <= 2000),
  equipment text[] not null default '{}' check (cardinality(equipment) <= 30),
  days_per_week smallint check (days_per_week between 1 and 7),
  created_at timestamptz not null default now()
);
create index on public.public_routines (creator_id);

create table public.routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 60),
  sport public.sport not null,
  notes text not null default '' check (char_length(notes) <= 10000),
  duration_min integer not null check (duration_min between 1 and 600),
  exercises jsonb not null check (jsonb_typeof(exercises) = 'array' and octet_length(exercises::text) <= 100000),
  -- Attribution as it was when copied: { name, username }.
  copied_from jsonb check (octet_length(copied_from::text) <= 500),
  source_id uuid references public.public_routines on delete set null,
  created_at timestamptz not null default now()
);
create index on public.routines (user_id);
create index on public.routines (source_id);

-- One weekly plan per person (shared/types Plan). Always read and saved whole.
create table public.plans (
  user_id uuid primary key default auth.uid() references public.profiles on delete cascade,
  rules jsonb not null default '[]' check (jsonb_typeof(rules) = 'array' and octet_length(rules::text) <= 200000),
  exceptions jsonb not null default '[]'
    check (jsonb_typeof(exceptions) = 'array' and octet_length(exceptions::text) <= 200000)
);

create table public.routine_ratings (
  routine_id uuid not null references public.public_routines on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  stars smallint not null check (stars between 1 and 5),
  primary key (routine_id, user_id)
);

-- owner_id null = the shared catalogue, otherwise someone's custom exercise.
create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid default auth.uid() references public.profiles on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  sport public.sport not null,
  mode text not null check (mode in ('loaded', 'weighted_bw', 'bodyweight', 'assisted', 'timed', 'distance')),
  muscle text not null default '' check (char_length(muscle) <= 60),
  equipment text not null default '' check (char_length(equipment) <= 60),
  body_part text not null default '',
  secondary text[] not null default '{}',
  steps text[] not null default '{}',
  synonyms text[] not null default '{}',
  source text not null default '',
  image text
);
create index on public.exercises (owner_id);

create table public.exercise_favorites (
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  exercise_id uuid not null references public.exercises on delete cascade,
  primary key (user_id, exercise_id)
);

-- Published routines with their totals. Runs with the owner's rights on purpose (no security_invoker): it counts
-- private rows (ratings, saved copies) and returns only the totals, plus my own rating.
create view public.public_routines_seen as
select
  p.*,
  coalesce((select round(avg(r.stars), 1) from public.routine_ratings r where r.routine_id = p.id), 0) as rating,
  (select count(*) from public.routine_ratings r where r.routine_id = p.id) as ratings,
  (select count(*) from public.routines c where c.source_id = p.id) as saves,
  (select r.stars from public.routine_ratings r where r.routine_id = p.id and r.user_id = auth.uid()) as my_rating
from public.public_routines p;

alter table public.journal_entries enable row level security;
alter table public.goals enable row level security;
alter table public.public_routines enable row level security;
alter table public.routines enable row level security;
alter table public.plans enable row level security;
alter table public.routine_ratings enable row level security;
alter table public.exercises enable row level security;
alter table public.exercise_favorites enable row level security;

grant select, insert, update, delete on
  public.journal_entries, public.goals, public.public_routines, public.routines, public.plans,
  public.routine_ratings, public.exercises, public.exercise_favorites
to authenticated;
grant select on public.public_routines_seen to authenticated;

create policy "my journal" on public.journal_entries for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "my goals" on public.goals for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "my routines" on public.routines for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "my plan" on public.plans for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "my ratings" on public.routine_ratings for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "my favorites" on public.exercise_favorites for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "signed-in users see published routines" on public.public_routines for select to authenticated using (true);
create policy "publish as myself" on public.public_routines for insert to authenticated
  with check (creator_id = (select auth.uid()));
create policy "edit what I published" on public.public_routines for update to authenticated
  using (creator_id = (select auth.uid())) with check (creator_id = (select auth.uid()));
create policy "delete what I published" on public.public_routines for delete to authenticated
  using (creator_id = (select auth.uid()));

create policy "see the catalogue and my exercises" on public.exercises for select to authenticated
  using (owner_id is null or owner_id = (select auth.uid()));
create policy "create my exercises" on public.exercises for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy "edit my exercises" on public.exercises for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "delete my exercises" on public.exercises for delete to authenticated
  using (owner_id = (select auth.uid()));
