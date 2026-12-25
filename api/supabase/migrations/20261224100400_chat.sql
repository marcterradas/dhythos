-- One-to-one chat. Only the two members can read or write.

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  -- The two user ids, sorted: the same pair can't have two conversations.
  pair text not null unique,
  created_at timestamptz not null default now()
);

create table public.conversation_members (
  conversation_id uuid not null references public.conversations on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);
create index on public.conversation_members (user_id);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations on delete cascade,
  sender_id uuid not null default auth.uid() references public.profiles on delete cascade,
  text text not null check (char_length(btrim(text)) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index on public.messages (conversation_id, created_at);
create index on public.messages (sender_id);

-- Runs with the owner's rights: a policy on conversation_members that reads conversation_members would loop.
create function private.in_conversation(conversation uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.conversation_members m
    where m.conversation_id = conversation and m.user_id = auth.uid()
  );
$$;
revoke execute on function private.in_conversation(uuid) from public;
grant execute on function private.in_conversation(uuid) to authenticated;

-- Opens (or finds) my conversation with someone. They must follow me, so strangers can't write to anyone.
create function public.start_conversation(other uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  key text := least(me::text, other::text) || ':' || greatest(me::text, other::text);
  found_id uuid;
begin
  if me is null or other is null or me = other then raise exception 'invalid conversation'; end if;
  select c.id into found_id from public.conversations c where c.pair = key;
  if found_id is not null then return found_id; end if;
  if not exists (select 1 from public.follows f where f.follower_id = other and f.followed_id = me) then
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
revoke execute on function public.start_conversation(uuid) from public, anon;
grant execute on function public.start_conversation(uuid) to authenticated;

alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;

grant select on public.conversations, public.conversation_members, public.messages to authenticated;
grant update (last_read_at) on public.conversation_members to authenticated;
grant insert (conversation_id, text) on public.messages to authenticated;

create policy "see my conversations" on public.conversations for select to authenticated
  using (private.in_conversation(id));
create policy "see who is in my conversations" on public.conversation_members for select to authenticated
  using (private.in_conversation(conversation_id));
create policy "mark mine as read" on public.conversation_members for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "read my conversations" on public.messages for select to authenticated
  using (private.in_conversation(conversation_id));
create policy "write in my conversations" on public.messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and private.in_conversation(conversation_id));
