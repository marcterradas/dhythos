-- Videos of the effort, one per workout. Private: <user id>/<file>.mp4 or .mov
-- Others only see one through a post of its owner that shows it, like photos (private.can_see_photo looks for the
-- path in the posts, whatever the kind of file).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('workout-videos', 'workout-videos', false, 52428800, array['video/mp4', 'video/quicktime']);

-- Replaces the yes/no in `video`, which stays until no installed app writes it.
alter table public.journal_entries add column video_path text
  check (char_length(video_path) <= 200 and split_part(video_path, '/', 1) = user_id::text);

create policy "add videos to my folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'workout-videos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "see my videos" on storage.objects for select to authenticated
  using (bucket_id = 'workout-videos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "delete my videos" on storage.objects for delete to authenticated
  using (bucket_id = 'workout-videos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "see videos of posts I can see" on storage.objects for select to authenticated
  using (bucket_id = 'workout-videos' and private.can_see_photo(name));

-- Same as before, but the entry needs a real video instead of the old yes/no.
create or replace function public.publish_marks(marks jsonb) returns void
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
  join public.journal_entries e on e.user_id = me and e.id = x."entryId" and e.video_path is not null
  join public.competitors c on c.user_id = me;
end $$;
