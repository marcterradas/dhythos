# Tasks

Spec: [`docs/design/`](docs/design/README.md). How the code works: Storybook › Logic (`storybook/docs/`).
Remove a task when it is done. Older design backlog: `git show 9daf029^:TASKS.md`.

## Next, in order (one branch and one PR each)

Done: database, login, journal, goals, routines, plan, exercises, profiles (public/private), follows, notifications, posts (text, workout and photos), profile photo, workout video.

1. **Public routines**
   - [ ] Publish one of mine, list them, rate and save; an athlete's profile shows theirs
2. **Messages**
   - [ ] Supabase repo; button to start a chat with someone who follows me (`start_conversation`)
   - [ ] Live updates (Realtime), also for the notification dot
3. **Rankeds**
   - [ ] Form to join and to leave; call `publish_marks` when a workout or the competition data changes
   - [ ] Decide: do a private profile's marks show on the boards? Today yes
4. **Remove the mocks**
   - [ ] Delete `adapters/memory`
   - [ ] Database types without anyone logging in from a terminal (CI job or from the migrations); today only the column names are tested
5. **Check in production**, when everything above is done
   - [ ] In production, once CI is green: with two accounts, ask to follow a private profile, accept, remove
   - [ ] Same two accounts, once posts are merged: share a workout, see it on the other's Home, like, comment, delete both
   - [ ] GitHub: protect `main`, require the `checks` job
   - [ ] Supabase dashboard: the project region is in the EU
   - [ ] Once photos are merged: change the profile photo and post with photos, on the web and on a phone
   - [ ] Attach a video to a workout on the web, an iPhone and an Android; share it, play it from the other account, remove it

## Before real users
- [ ] Delete the account from the app, with its files (deleting it in the dashboard leaves the photos behind)
- [ ] Block a person
- [ ] Exercise thumbnails: own licence from Gym visual, or other pictures (`app/assets/exercises/CREDITS.md`)
- [ ] Google and Apple login (buttons removed until they work); email links that open the phone app
- [ ] Own email provider (custom SMTP) and domain: the built-in one only reaches the Supabase team, 2 emails per hour
- [ ] Second Supabase project for previews, so they stop sharing data with production
- [ ] Paid plan or own backups: the free plan has none and pauses after a week without use

## Later
- [ ] Videos: compress on Android (needs a native library and a development build), keep the sound on the web, upload progress
- [ ] Drop the old `journal_entries.video` column, once no installed app writes it
- [ ] Repost and save a post (buttons removed until they work); edit a post
- [ ] Search people on the server (today: among the 50 newest); choose my main sport in Edit profile (suggestions filter by it)
- [ ] Dashboard to add and edit exercises; until then, a migration. People adding their own (removed until then)

## Then: tests
- [ ] Runner: `node:test` vs Vitest (the use cases need the `@/` alias)
- [ ] Domain suite; use cases against small in-memory ports (access rules done: `npm run db:test`)
- [ ] CI (`.github/workflows/ci.yml`): add the format check once `web` and `app/tsconfig.json` are formatted
