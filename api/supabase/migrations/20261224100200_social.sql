-- Posts, likes, comments, reports and notifications.

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  sport public.sport not null,
  title text not null check (char_length(btrim(title)) between 1 and 100),
  text text not null default '' check (char_length(text) <= 2000),
  -- What the author chose to share (shared/types Post). Never linked to the Journal entry, which stays private.
  media jsonb not null default '[]' check (jsonb_typeof(media) = 'array' and octet_length(media::text) <= 10000),
  stats jsonb check (octet_length(stats::text) <= 2000),
  splits jsonb check (jsonb_typeof(splits) = 'array' and octet_length(splits::text) <= 50000),
  exercises jsonb check (jsonb_typeof(exercises) = 'array' and octet_length(exercises::text) <= 50000),
  created_at timestamptz not null default now()
);
create index on public.posts (user_id, created_at desc);
create index on public.posts (created_at desc);

create table public.post_kudos (
  post_id uuid not null references public.posts on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index on public.post_kudos (user_id);

create table public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  text text not null check (char_length(btrim(text)) between 1 and 500),
  created_at timestamptz not null default now()
);
create index on public.post_comments (post_id, created_at);
create index on public.post_comments (user_id);

-- Fake-video reports. Only the reporter sees their own report, never the reported person.
create table public.post_reports (
  post_id uuid not null references public.posts on delete cascade,
  reporter_id uuid not null default auth.uid() references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, reporter_id)
);
create index on public.post_reports (reporter_id);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  type text not null check (type in ('like', 'comment', 'follow', 'achievement', 'message')),
  actor_id uuid references public.profiles on delete cascade,
  post_id uuid references public.posts on delete cascade,
  content text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.notifications (user_id, created_at desc);
create index on public.notifications (actor_id);
create index on public.notifications (post_id);
-- Liking or following again after undoing it doesn't notify twice.
create unique index one_like_notification on public.notifications (user_id, actor_id, post_id) where type = 'like';
create unique index one_follow_notification on public.notifications (user_id, actor_id) where type = 'follow';

-- Notifications are only written by these triggers, so nobody can fake one.
create function private.notify_post_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notifications (user_id, type, actor_id, post_id, content)
  select p.user_id, tg_argv[0], new.user_id, p.id,
    case when tg_argv[0] = 'comment' then to_jsonb(new) ->> 'text' else p.title end
  from public.posts p
  where p.id = new.post_id and p.user_id <> new.user_id
  on conflict do nothing;
  return null;
end $$;

create function private.notify_followed() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notifications (user_id, type, actor_id)
  values (new.followed_id, 'follow', new.follower_id)
  on conflict do nothing;
  return null;
end $$;
revoke execute on function private.notify_post_owner(), private.notify_followed() from public;

create trigger notify_like after insert on public.post_kudos
for each row execute function private.notify_post_owner('like');
create trigger notify_comment after insert on public.post_comments
for each row execute function private.notify_post_owner('comment');
create trigger notify_follow after insert on public.follows
for each row execute function private.notify_followed();

alter table public.posts enable row level security;
alter table public.post_kudos enable row level security;
alter table public.post_comments enable row level security;
alter table public.post_reports enable row level security;
alter table public.notifications enable row level security;

-- Insert and update list their columns, so nobody can choose an author or a date.
grant select, delete on public.posts, public.post_kudos, public.post_comments to authenticated;
grant insert (sport, title, text, media, stats, splits, exercises) on public.posts to authenticated;
grant update (title, text, media) on public.posts to authenticated;
grant insert (post_id) on public.post_kudos to authenticated;
grant insert (post_id, text) on public.post_comments to authenticated;
grant select on public.post_reports to authenticated;
grant insert (post_id) on public.post_reports to authenticated;
grant select, delete on public.notifications to authenticated;
grant update (read) on public.notifications to authenticated;

-- ponytail: a post is visible to every signed-in user. Upgrade: a visibility column (followers / private, spec §14.2).
create policy "signed-in users see posts" on public.posts for select to authenticated using (true);
create policy "post as myself" on public.posts for insert to authenticated with check (user_id = (select auth.uid()));
create policy "edit my posts" on public.posts for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "delete my posts" on public.posts for delete to authenticated using (user_id = (select auth.uid()));

create policy "signed-in users see likes" on public.post_kudos for select to authenticated using (true);
create policy "like as myself" on public.post_kudos for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "unlike as myself" on public.post_kudos for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "signed-in users see comments" on public.post_comments for select to authenticated using (true);
create policy "comment as myself" on public.post_comments for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "delete my comments and those on my posts" on public.post_comments for delete to authenticated
  using (
    user_id = (select auth.uid())
    or exists (select 1 from public.posts p where p.id = post_id and p.user_id = (select auth.uid()))
  );

create policy "see my reports" on public.post_reports for select to authenticated
  using (reporter_id = (select auth.uid()));
create policy "report someone else's post" on public.post_reports for insert to authenticated
  with check (
    reporter_id = (select auth.uid())
    and exists (select 1 from public.posts p where p.id = post_id and p.user_id <> (select auth.uid()))
  );

create policy "see my notifications" on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));
create policy "mark my notifications" on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "delete my notifications" on public.notifications for delete to authenticated
  using (user_id = (select auth.uid()));
