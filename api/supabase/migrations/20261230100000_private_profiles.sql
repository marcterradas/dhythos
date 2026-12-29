-- Private profiles and follow requests.
-- Of a private profile everyone still sees the card (name, handle, photo, bio, city, sport, pinned achievements,
-- follower counts), so it can be found and asked to follow. Posts, likes and comments are for accepted followers.
-- Not hidden, because publishing them is a choice of its own: Rankeds marks and published routines.

alter table public.profiles add column is_private boolean not null default false;
grant update (is_private) on public.profiles to authenticated;

-- false = a request the other person hasn't answered yet.
alter table public.follows add column accepted boolean not null default true;
grant update (accepted) on public.follows to authenticated;

-- The database decides it, never the person who follows: they can only insert `followed_id`.
create function private.set_follow_accepted() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.accepted := not (select p.is_private from public.profiles p where p.id = new.followed_id);
  return new;
end $$;
create trigger set_follow_accepted before insert on public.follows
for each row execute function private.set_follow_accepted();

-- Opening the profile accepts everyone who was waiting.
create function private.accept_waiting() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.follows f set accepted = true where f.followed_id = new.id and not f.accepted;
  return null;
end $$;
create trigger accept_waiting after update of is_private on public.profiles
for each row when (old.is_private and not new.is_private) execute function private.accept_waiting();

-- Can I see what this person shares?
create function private.can_see(person uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select person = auth.uid()
    or exists (select 1 from public.profiles p where p.id = person and not p.is_private)
    or exists (
      select 1 from public.follows f
      where f.follower_id = auth.uid() and f.followed_id = person and f.accepted
    );
$$;

revoke execute on function private.set_follow_accepted(), private.accept_waiting(), private.can_see(uuid) from public;
grant execute on function private.can_see(uuid) to authenticated;

-- Follows: each person sees and undoes their own, in both directions. Everyone else only gets the totals below.
drop policy "signed-in users see follows" on public.follows;
create policy "see my follows" on public.follows for select to authenticated
  using ((select auth.uid()) in (follower_id, followed_id));
create policy "accept my followers" on public.follows for update to authenticated
  using (followed_id = (select auth.uid())) with check (followed_id = (select auth.uid()) and accepted);
drop policy "unfollow as myself" on public.follows;
create policy "unfollow, or remove a follower" on public.follows for delete to authenticated
  using ((select auth.uid()) in (follower_id, followed_id));

-- Totals, asked for as two more columns of a profile: select=*,followers,following
create function public.followers(public.profiles) returns bigint
language sql stable security definer set search_path = '' as $$
  select count(*) from public.follows f where f.followed_id = $1.id and f.accepted;
$$;
create function public.following(public.profiles) returns bigint
language sql stable security definer set search_path = '' as $$
  select count(*) from public.follows f where f.follower_id = $1.id and f.accepted;
$$;

-- Athletes I don't follow and haven't asked to.
-- ponytail: the 50 newest. Upgrade: search on the server and a real ranking, once there are more people than that.
create function public.suggested_athletes() returns setof public.profiles
language sql stable set search_path = '' as $$
  select p.* from public.profiles p
  where p.id <> auth.uid()
    and not exists (select 1 from public.follows f where f.follower_id = auth.uid() and f.followed_id = p.id)
  order by p.created_at desc
  limit 50;
$$;
revoke execute on function
  public.followers(public.profiles), public.following(public.profiles), public.suggested_athletes()
from public, anon;
grant execute on function
  public.followers(public.profiles), public.following(public.profiles), public.suggested_athletes()
to authenticated;

-- Posts follow the profile. What hangs from a post (likes, comments) is as visible as the post.
drop policy "signed-in users see posts" on public.posts;
create policy "see posts of people I can see" on public.posts for select to authenticated
  using (private.can_see(user_id));

drop policy "signed-in users see likes" on public.post_kudos;
create policy "see likes of posts I can see" on public.post_kudos for select to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id));
drop policy "like as myself" on public.post_kudos;
create policy "like as myself a post I can see" on public.post_kudos for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.posts p where p.id = post_id));

drop policy "signed-in users see comments" on public.post_comments;
create policy "see comments of posts I can see" on public.post_comments for select to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id));
drop policy "comment as myself" on public.post_comments;
create policy "comment as myself on a post I can see" on public.post_comments for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.posts p where p.id = post_id));

-- Two more notifications: someone asks to follow me (request), someone accepted me (accept).
alter table public.notifications drop constraint notifications_type_check;
alter table public.notifications add constraint notifications_type_check
  check (type in ('like', 'comment', 'follow', 'request', 'accept', 'achievement', 'message'));
create unique index one_request_notification on public.notifications (user_id, actor_id) where type = 'request';
create unique index one_accept_notification on public.notifications (user_id, actor_id) where type = 'accept';

create or replace function private.notify_followed() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.notifications (user_id, type, actor_id)
    values (new.followed_id, case when new.accepted then 'follow' else 'request' end, new.follower_id)
    on conflict do nothing;
    return null;
  end if;
  -- Accepted, declined or taken back: there is nothing left to answer.
  delete from public.notifications n
  where n.type = 'request' and n.user_id = old.followed_id and n.actor_id = old.follower_id;
  if tg_op = 'UPDATE' then
    insert into public.notifications (user_id, type, actor_id)
    values (new.follower_id, 'accept', new.followed_id)
    on conflict do nothing;
  end if;
  return null;
end $$;
create trigger notify_accepted after update of accepted on public.follows
for each row when (new.accepted and not old.accepted) execute function private.notify_followed();
create trigger notify_unfollowed after delete on public.follows
for each row execute function private.notify_followed();

-- Chat: a request that is still waiting doesn't count as following.
create or replace function public.start_conversation(other uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  key text := least(me::text, other::text) || ':' || greatest(me::text, other::text);
  found_id uuid;
begin
  if me is null or other is null or me = other then raise exception 'invalid conversation'; end if;
  select c.id into found_id from public.conversations c where c.pair = key;
  if found_id is not null then return found_id; end if;
  if not exists (
    select 1 from public.follows f where f.follower_id = other and f.followed_id = me and f.accepted
  ) then
    raise exception 'they do not follow you';
  end if;
  insert into public.conversations (pair) values (key)
  on conflict (pair) do update set pair = excluded.pair
  returning id into found_id;
  insert into public.conversation_members (conversation_id, user_id)
  values (found_id, me), (found_id, other)
  on conflict do nothing;
  return found_id;
end $$;
