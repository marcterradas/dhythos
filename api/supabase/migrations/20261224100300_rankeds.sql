-- Rankeds. Competing is opt-in: no competitors row, no public marks.

-- Private: holds the exact bodyweight.
create table public.competitors (
  user_id uuid primary key default auth.uid() references public.profiles on delete cascade,
  division text not null check (division in ('Male', 'Female')),
  bodyweight_kg numeric not null check (bodyweight_kg between 20 and 400),
  country text check (char_length(country) <= 100),
  city text check (char_length(city) <= 100),
  check (city is null or country is not null)
);

-- Public results. Weight category only, and no link to the Journal entry. Stop competing = marks gone.
create table public.marks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.competitors on delete cascade,
  event_id text not null check (char_length(event_id) between 1 and 60),
  division text not null check (division in ('Male', 'Female')),
  category numeric,
  value numeric not null check (value > 0),
  date date not null,
  country text,
  city text
);
create index on public.marks (event_id, division, category);
create index on public.marks (user_id);

-- Replaces all my public marks in one go. marks: [{ entryId, eventId, category, value }].
-- The app works out the marks (shared/domain/rankeds); division, region and date come from the stored rows, and an
-- entry only counts if it is mine and has a video.
create function public.publish_marks(marks jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  -- One publish at a time per person, so two at once can't leave duplicates.
  perform 1 from public.competitors c where c.user_id = me for update;
  delete from public.marks m where m.user_id = me;
  insert into public.marks (user_id, event_id, division, category, value, date, country, city)
  select me, x."eventId", c.division, x.category, x.value, e.date, c.country, c.city
  from jsonb_to_recordset(publish_marks.marks) as x("entryId" text, "eventId" text, category numeric, value numeric)
  join public.journal_entries e on e.user_id = me and e.id = x."entryId" and e.video
  join public.competitors c on c.user_id = me;
end $$;
revoke execute on function public.publish_marks(jsonb) from public, anon;
grant execute on function public.publish_marks(jsonb) to authenticated;

alter table public.competitors enable row level security;
alter table public.marks enable row level security;

grant select, insert, update, delete on public.competitors to authenticated;
grant select on public.marks to authenticated;

create policy "my competition data" on public.competitors for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "signed-in users see marks" on public.marks for select to authenticated using (true);
