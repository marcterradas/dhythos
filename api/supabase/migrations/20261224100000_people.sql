-- People. Every table in this project: Row Level Security on, and grants written out one by one.
-- A signed-out visitor (anon) gets nothing. auth.uid() = the signed-in user.

-- New objects start closed, whatever the platform default is.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;
alter default privileges revoke execute on functions from public;

-- Helpers and triggers live here: the public API doesn't expose this schema.
create schema private;
grant usage on schema private to authenticated;

create domain public.sport as text
  check (value in ('strength', 'running', 'cycling', 'yoga', 'swimming', 'cardio'));

-- What other athletes can see.
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_.]{3,30}$'),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  avatar text check (avatar ~ '^https://' and char_length(avatar) <= 500),
  bio text check (char_length(bio) <= 300),
  location text check (char_length(location) <= 100),
  primary_sport public.sport,
  pinned_achievements text[] not null default '{}' check (cardinality(pinned_achievements) <= 3),
  created_at timestamptz not null default now()
);

-- What only the owner can see. A separate table, because access rules work on rows, not columns.
create table public.profile_private (
  user_id uuid primary key default auth.uid() references public.profiles on delete cascade,
  birth_date date,
  sex text check (sex in ('male', 'female', 'unset')),
  height_cm numeric check (height_cm between 50 and 272),
  weight_kg numeric check (weight_kg between 20 and 400)
);

create table public.follows (
  follower_id uuid not null default auth.uid() references public.profiles on delete cascade,
  followed_id uuid not null references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followed_id),
  check (follower_id <> followed_id)
);
create index on public.follows (followed_id);

-- A new account gets its profile. The handle is random: one made from the email would leak it.
create function private.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username, name)
  values (
    new.id,
    'user_' || left(replace(gen_random_uuid()::text, '-', ''), 12),
    coalesce(nullif(btrim(left(btrim(new.raw_user_meta_data ->> 'name'), 60)), ''), 'Athlete')
  );
  insert into public.profile_private (user_id) values (new.id);
  return new;
end $$;
revoke execute on function private.create_profile() from public;

create trigger create_profile after insert on auth.users
for each row execute function private.create_profile();

alter table public.profiles enable row level security;
alter table public.profile_private enable row level security;
alter table public.follows enable row level security;

grant select on public.profiles to authenticated;
grant update (username, name, avatar, bio, location, primary_sport, pinned_achievements) on public.profiles to authenticated;
grant select on public.profile_private to authenticated;
grant update (birth_date, sex, height_cm, weight_kg) on public.profile_private to authenticated;
grant select, delete on public.follows to authenticated;
grant insert (followed_id) on public.follows to authenticated;

-- ponytail: every profile is visible to signed-in users. Upgrade: private profiles + follow requests (spec §10.1).
create policy "signed-in users see profiles" on public.profiles for select to authenticated using (true);
create policy "edit my profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "see my private data" on public.profile_private for select to authenticated
  using (user_id = (select auth.uid()));
create policy "edit my private data" on public.profile_private for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "signed-in users see follows" on public.follows for select to authenticated using (true);
create policy "follow as myself" on public.follows for insert to authenticated
  with check (follower_id = (select auth.uid()));
create policy "unfollow as myself" on public.follows for delete to authenticated
  using (follower_id = (select auth.uid()));
