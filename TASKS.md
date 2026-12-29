# Tasks

Spec: [`docs/design/`](docs/design/README.md). How the code works: Storybook › Logic (`storybook/docs/`).
Remove a task when it is done. Older design backlog: `git show 9daf029^:TASKS.md`.

## Backend (Supabase)

1. **App layers on fixtures**: done (`app/src/api`).
2. **Database online** (root `api/`; tables, access rules, tests and CI are written)
   - [ ] Supabase dashboard: the project region is in the EU
   - [ ] GitHub: protect `main`, require the `checks` job
3. **Login, journal, goals, routines, plan, my profile, exercises**: done
   - [ ] Database types without anyone logging in from a terminal (CI job or from the migrations); today only the column names are tested
   - [ ] Profile photo: upload to Storage (the button is removed until then)
4. **The rest, one repo at a time**
   - [ ] People, follows, posts: feed = followed accounts only, paginated; unfollow and follow buttons on profiles
   - [ ] Post composer screen (`api.createPost` is ready, nothing calls it); repost and save
   - [ ] Public routines: publish one (needs an owner), list them (no screen links to them); an athlete's profile shows theirs
   - [ ] Rankeds: form to join (nobody can compete until then); call `publish_marks` when an entry or the competition data changes
   - [ ] Notifications and messages (screen to start a conversation: `start_conversation`; Realtime)
5. **Remove the mocks**
   - [ ] Delete `adapters/memory`

## Before real users
- [ ] Exercise thumbnails: own licence from Gym visual, or other pictures (`app/assets/exercises/CREDITS.md`)
- [ ] Google and Apple login (buttons removed until they work); email links that open the phone app
- [ ] Own email provider (custom SMTP) and domain: the built-in one only reaches the Supabase team, 2 emails per hour
- [ ] Second Supabase project for previews, so they stop sharing data with production
- [ ] Paid plan or own backups: the free plan has none and pauses after a week without use

## Later
- [ ] Dashboard to add and edit exercises; until then, a migration. People adding their own (removed until then)

## Then: tests
- [ ] Runner: `node:test` vs Vitest (the use cases need the `@/` alias)
- [ ] Domain suite; use cases against small in-memory ports (access rules done: `npm run db:test`)
- [ ] CI (`.github/workflows/ci.yml`): add the format check once `web` and `app/tsconfig.json` are formatted
