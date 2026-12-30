-- What a list of posts needs beyond the row. Asked for as more columns of a post, or used as a filter:
-- select=*,kudos,kudoed,reported&in_feed=is.true
-- They run with the caller's own access, so they never tell more than the tables do.

create function public.kudos(public.posts) returns bigint
language sql stable set search_path = '' as $$
  select count(*) from public.post_kudos k where k.post_id = $1.id;
$$;
create function public.kudoed(public.posts) returns boolean
language sql stable set search_path = '' as $$
  select exists (select 1 from public.post_kudos k where k.post_id = $1.id and k.user_id = auth.uid());
$$;
create function public.reported(public.posts) returns boolean
language sql stable set search_path = '' as $$
  select exists (select 1 from public.post_reports r where r.post_id = $1.id and r.reporter_id = auth.uid());
$$;

-- Home: mine and those of the people I follow (a request still waiting doesn't count).
-- ponytail: checked post by post, newest first. Upgrade: a function that starts from my follows, once there are
-- many posts from people I don't follow in between.
create function public.in_feed(public.posts) returns boolean
language sql stable set search_path = '' as $$
  select $1.user_id = auth.uid() or exists (
    select 1 from public.follows f
    where f.follower_id = auth.uid() and f.followed_id = $1.user_id and f.accepted
  );
$$;

revoke execute on function
  public.kudos(public.posts), public.kudoed(public.posts), public.reported(public.posts), public.in_feed(public.posts)
from public, anon;
grant execute on function
  public.kudos(public.posts), public.kudoed(public.posts), public.reported(public.posts), public.in_feed(public.posts)
to authenticated;

-- A deleted comment also leaves the notification that quotes it.
create function private.forget_comment() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.notifications n
  where n.type = 'comment' and n.post_id = old.post_id and n.actor_id = old.user_id and n.content = old.text;
  return null;
end $$;
revoke execute on function private.forget_comment() from public;
create trigger forget_comment after delete on public.post_comments
for each row execute function private.forget_comment();
