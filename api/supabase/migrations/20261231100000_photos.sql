-- Photos. Every file lives in its owner's folder: <user id>/<file>.jpg
-- avatars: public, like the rest of a profile's card (anyone with the address can open the file).
-- post-photos: private, as visible as the post that shows them.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('avatars', 'avatars', true, 1048576, array['image/jpeg']),
  ('post-photos', 'post-photos', false, 2097152, array['image/jpeg']);

create index on public.posts using gin (media jsonb_path_ops);

-- Is this file in a post I can see? A file not published, or whose post was deleted, is nobody else's to see.
-- The post must belong to the owner of the folder, so naming someone's file in a post of mine opens nothing.
create function private.can_see_photo(path text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.posts p
    where p.media @> jsonb_build_array(jsonb_build_object('path', path))
      and p.user_id::text = split_part(path, '/', 1)
      and private.can_see(p.user_id)
  );
$$;
revoke execute on function private.can_see_photo(text) from public;
grant execute on function private.can_see_photo(text) to authenticated;

create policy "add photos to my folder" on storage.objects for insert to authenticated
  with check (
    bucket_id in ('avatars', 'post-photos') and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy "see my photos" on storage.objects for select to authenticated
  using (bucket_id in ('avatars', 'post-photos') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "delete my photos" on storage.objects for delete to authenticated
  using (bucket_id in ('avatars', 'post-photos') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "see photos of posts I can see" on storage.objects for select to authenticated
  using (bucket_id = 'post-photos' and private.can_see_photo(name));
