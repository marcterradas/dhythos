# Tasks

Spec: [`docs/design/`](docs/design/README.md). How the code works: Storybook › Logic (`storybook/docs/`).
Remove a task when it is done. Older design backlog: `git show 9daf029^:TASKS.md`.

## Backend (Supabase)

1. **App layers on fixtures**: done (`app/src/api`).
2. **Database online** (root `api/`; tables, access rules, tests and CI are written)
   - [ ] Supabase: access token limited to this project
   - [ ] GitHub: environment `production`, branch `main` only, secrets `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD`, required reviewer
   - [ ] PR `api-layers` → `main`, `checks` green, merge, approve the `database` job
   - [ ] Supabase dashboard: the tables are there, and the project region is in the EU
   - [ ] GitHub: protect `main`, require the `checks` job
   - [ ] Vercel: `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` (Production + Preview)
   - [ ] Supabase Auth: Site URL + redirect URLs (localhost:8081, Vercel previews)
3. **Login + Journal end to end**
   - [ ] Database types without anyone logging in from a terminal (CI job or from the migrations)
   - [ ] Install `@supabase/supabase-js`; auth port + adapter, real `login.js` (email first), session kept on the device
   - [ ] Same device storage for the workout draft (`adapters/draft.ts` only persists on the web)
   - [ ] Validate the handle like the database does (`a-z 0-9 _ .`, 3 to 30)
   - [ ] Journal and goals repos (the API returns at most 1000 rows per call: page the history); error and offline states in the screens (`useLoad` returns `error`, nobody shows it)
4. **The rest, one repo at a time**
   - [ ] Routines, plan, exercises (images to Storage; public routines need an owner)
   - [ ] People, follows, posts: feed = followed accounts only, paginated; unfollow and follow buttons on profiles
   - [ ] Post composer screen (`api.createPost` is ready, nothing calls it); repost and save
   - [ ] Rankeds: call `publish_marks` when an entry or the competition data changes
   - [ ] Notifications and messages (screen to start a conversation: `start_conversation`; Realtime)
5. **Remove the mocks**
   - [ ] Seed 3 users flagged `is_demo` (Alex Reed: strength, Maya Torres: hybrid, Priya Patel: beginner, almost empty) + one command that removes them and their data
   - [ ] Delete `adapters/memory` (keep the exercise catalogue as seed)

## Before real users
- [ ] Own email provider (custom SMTP) and domain: the built-in one only reaches the Supabase team, 2 emails per hour
- [ ] Second Supabase project for previews, so they stop sharing data with production
- [ ] Paid plan or own backups: the free plan has none and pauses after a week without use

## Then: tests
- [ ] Runner: `node:test` vs Vitest (the use cases need the `@/` alias)
- [ ] Domain suite; use cases against small in-memory ports (access rules done: `npm run db:test`)
- [ ] CI (`.github/workflows/ci.yml`): add the format check once `web` and `app/tsconfig.json` are formatted
