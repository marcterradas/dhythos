# Tasks

Spec: [`docs/design/`](docs/design/README.md). How the code works: Storybook › Logic (`storybook/docs/`).
Remove a task when it is done. Older design backlog: `git show 9daf029^:TASKS.md`.

## Next, in order (one branch and one PR each)

Done: database, login, journal, goals, routines, plan, exercises, profiles (public/private), follows, notifications.

0. **Close `people-follows`**
   - [ ] Commit and push the app part, open the PR, merge
   - [ ] In production, once CI is green: with two accounts, ask to follow a private profile, accept, remove
   - [ ] GitHub: protect `main`, require the `checks` job
   - [ ] Supabase dashboard: the project region is in the EU
1. **Posts**
   - [ ] Supabase repo: feed (followed accounts and mine, in pages), a person's posts, likes, comments, reports
   - [ ] Screen to write a post, also from a finished workout (`api.createPost` is ready, nothing calls it)
   - [ ] Explore: posts of public profiles
   - [ ] Delete my post, delete a comment; repost and save: build them or remove the buttons
2. **Uploads (Supabase Storage)**
   - [ ] Buckets with access rules (a private profile's files too), size and type limits
   - [ ] Profile photo (the button is removed until then)
   - [ ] Photos in posts
   - [ ] Workout video: today "Attach video" only saves a yes/no. Check the free plan's space first
3. **Public routines**
   - [ ] Publish one of mine, list them, rate and save; an athlete's profile shows theirs
4. **Messages**
   - [ ] Supabase repo; button to start a chat with someone who follows me (`start_conversation`)
   - [ ] Live updates (Realtime), also for the notification dot
5. **Rankeds** (needs the videos)
   - [ ] Form to join and to leave; call `publish_marks` when a workout or the competition data changes
   - [ ] Decide: do a private profile's marks show on the boards? Today yes
6. **Remove the mocks**
   - [ ] Delete `adapters/memory`
   - [ ] Database types without anyone logging in from a terminal (CI job or from the migrations); today only the column names are tested

## Before real users
- [ ] Block a person
- [ ] Exercise thumbnails: own licence from Gym visual, or other pictures (`app/assets/exercises/CREDITS.md`)
- [ ] Google and Apple login (buttons removed until they work); email links that open the phone app
- [ ] Own email provider (custom SMTP) and domain: the built-in one only reaches the Supabase team, 2 emails per hour
- [ ] Second Supabase project for previews, so they stop sharing data with production
- [ ] Paid plan or own backups: the free plan has none and pauses after a week without use

## Later
- [ ] Repost and save a post (buttons removed until they work); edit a post
- [ ] Search people on the server (today: among the 50 newest); choose my main sport in Edit profile (suggestions filter by it)
- [ ] Dashboard to add and edit exercises; until then, a migration. People adding their own (removed until then)

## Then: tests
- [ ] Runner: `node:test` vs Vitest (the use cases need the `@/` alias)
- [ ] Domain suite; use cases against small in-memory ports (access rules done: `npm run db:test`)
- [ ] CI (`.github/workflows/ci.yml`): add the format check once `web` and `app/tsconfig.json` are formatted
