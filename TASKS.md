# Tasks

Spec: [`docs/design/`](docs/design/README.md) (§ = section in the spec).
**Current focus: design / frontend on mock data.** Backend, database and tests wait until the design phases are done.
When a part is complete, remove its tasks here **and** its section from `docs/design/` (the code is the record from then on).
Order: Home done → Journal → Explore (Discover · Rankeds in one tab, done as structure) → identity/social → privacy/a11y → extras.
Code rules for every component: see CLAUDE.md › Components (no comments, docs in Storybook, typed props, logic in hooks, all text through i18n).

## 0. Code review (apply the component rules everywhere)
- [ ] Move every user-facing string into `ui/i18n/en.ts` (+ `es.ts`) via `const t = useT()`. Done: Settings, Home (+ NavBar, AppHeader, ResumeBar, Post, WorkoutSummary, ExerciseTable), Journal tab (Log/Progress/Saved + sheets, calendar, JournalEntry), workout, session/[id], routine/[id], workouts/[id] (+ ExerciseCard, ExercisePicker, ExerciseModal, FinishReview, WorkoutCharts), `format.js`. Next: Explore, profile, notifications, login, other base `copy` objects (RankEmblem, AchievementTile, Sheet, Dialog, EmptyState)
- [ ] Fixtures send display text (`post.when` "2h ago", `badge.label`): API should return a timestamp / badge id, app formats with `Intl.RelativeTimeFormat` + `t()`
- [ ] Drop display labels from `shared/domain` once no screen reads them (UI translates by id: `sport.*`, `mood.*`, `felt.*`, weekdays via `weekdayName`): `SPORT_TYPES.label`, `MOODS.label`, `WEEKDAYS.label/long`, `SATISFACTION`. Domain errors are codes (done: `validateEntryForm`, `setErrors`, `validateCustomExercise`, `validateRoutine`; `percentOfBest` metric is an id). Domain default title `'Workout'` (session) still English
- [ ] Catalog/fixture content is English data: exercise names, muscles, equipment, steps, routine level. Localize in the API (per-locale fields) when the backend lands
- [ ] Persist the chosen language (in-memory now, resets to device language on reload)
- [ ] Per screen/organism: move logic out of JSX into a `useX()` hook (or `shared/domain` when it's a business rule); template keeps only render + simple ifs
- [ ] Remove comments from components (docs move to Storybook; JSDoc only where types can't explain)
- [ ] Convert components to `.tsx` with typed `Props`. Done: atoms, molecules, theme. Left: organisms, templates, hooks, routes

## 0b. Storybook (component docs)
- [ ] Stories for organisms + templates (all states/variants, fixture-shaped props). Atoms + molecules done
- [ ] On-device `@storybook/react-native` only if needed later
- [ ] Hook/logic docs: MDX pages for the main `useX()` hooks and domain flows where a story isn't enough
- [ ] Review pass, one folder at a time: routes → organisms → molecules → atoms. Done: Home, Journal (+ workout, session detail), Explore. Left: profile, u/[handle], notifications, settings, login, templates, post, StoryViewer/TrainingSummary/RankInfo/ExerciseModal


## 1. Explore (§5) — one tab: Discover · Rankeds (`/explore?tab=`)
- [ ] Vertical 9:16 video feed with like / vote / save / share rail (§5.2)
- [ ] Recommended / Top Voted / Recent + filters (§5.2)
- [ ] Browse: Trending, Community Favorites, Workouts, Athletes, Community Posts (§5.3)
- [ ] Unified search across athletes, exercises, routines, posts, tags (§5.4)

## 2. Journal (§6)
- [ ] Log leftovers: desktop two-column (calendar | day), date/type history filters, "Set rest day" from the calendar (§6.1, §6.2)
- [ ] Active workout leftovers: ±2.5 kg quick buttons, warm-up/drop set types, supersets, search in Start sheet (§6.2, §6.4)
- [ ] Library leftovers: edit custom exercise, sport filter, prior records/history + related tutorials in exercise details, replace exercise in a workout (§6.4, §6.6)
- [ ] Finish leftovers: achievement candidates, "Save as routine" (§6.7)
- [ ] Detail leftovers: edit logged sets (now only title/feeling/note), tap-to-inspect bars, metric selector (best load / est. 1RM) on the comparison chart, pace-based % of best for cardio (§6.8)
- [ ] Saved leftovers: folders, Move/Share in the card menu, delete option "keep snapshots on planned days", reschedule / mark skipped for a missed planned day, weekly goal independent of streak, drag to reorder (§6.9)
- [ ] Progress filters (period/sport/exercise) on real data (§6.10)
- [ ] Goals CRUD (§6.11)
- [ ] Cardio: manual entry + labelled synthetic-GPS demo (§6.12)

## 3. Rankeds (§7) — lives in Explore › Rankeds
- [ ] My Marks filters (sport/date); board row → mark detail when permitted; cross-category comparison placeholder (§7.3, §7.9)
- [ ] Emblem artwork: swap the View/Ionicons emblems (`RankEmblem`) for six original vectors once react-native-svg lands (§7.2)
- [ ] Promotion celebration + share card; user can feature one of tied ranks on Profile (§7.11)

Deferred: Duels (§7.10), not planned for now.
MVP rule: marks are derived from the Journal (`marksFrom` in `shared/domain/rankeds`); only workouts with a video attached count. No submission flow, no review queue, no statuses: users report fake videos from the feed (§5.5, §7.7, §7.8 deferred, see Later).

## 5. Achievements (§9)
- [ ] Replace ladder achievements with Appendix B catalogue (180, 24 secret) as data (§9.1)
- [ ] Rule engine on committed events, idempotent awards (§9.4)
- [ ] Collection grid: filters, Next up, hidden "???" tiles, detail sheet (§9.2, §9.3)
- [ ] Batched unlock toast after save (§9.6)

## 6. Profile (§10)
- [ ] Own vs other vs private profile header, follow requests (§10.1)
- [ ] Top-3 official ranks (approved only) (§10.2)
- [ ] Tabs Posts / Achievements / Stats / Leaderboard; pin, grid view (§10.3)
- [ ] Create sheet: post + story composer with audience (§10.4)
- [ ] Stats: month vs previous month, streak (§10.5)
- [ ] Edit profile (handle validation, max 3 sports) (§10.1)
- [ ] Private Saved library (§10.6)

## 8. Platform (§12–§14)
- [ ] Notifications: tabs, grouping, mark read, preferences (§12)
- [ ] Onboarding (optional) + Reset Demo (§13)
- [ ] Settings IA: privacy, notifications, units, week start, appearance (§14.1)
- [ ] Central `canView(actor, entity)` policy in `shared/domain`, used by every list (§14.2)
- [ ] Report action on posts/comments/profiles/messages/evidence (§14.3)
- [ ] Accessibility pass: labels, focus, contrast, reduced motion (§14.4)

## 9. Demo data & QA (§17, §18)
- [ ] Seed fixtures per §17 (8–12 athletes, 20–30 posts, linked marks, demo user Male 84 kg +55 kg Gold pull-up)
- [ ] Run end-to-end scenarios table (§18.2)
- [ ] Responsive check 360 → 1440 px (§2.4)

## After design: backend, tests, ops

### Real backend (Supabase) — see CLAUDE.md
- [ ] Compare Supabase vs Firebase / PocketBase / own Node API; record decision
- [ ] Model Postgres schema from `ApiContract` + `api/src/data/*` + spec entities (data.md §16.1)
- [ ] Auth: email + Google/Apple; replace `login.js` mock
- [ ] Storage for post/story/evidence media
- [ ] Row-level security implementing the access matrix (platform.md §14.2)
- [ ] Swap each `api/src/index.ts` body for a Supabase query; keep fixture backend selectable for offline dev
- [ ] Server-side logic (ranking, achievements) as Postgres/Edge Functions reusing `shared/domain` (Deno import map)
- [ ] Realtime for messages + notifications
- [ ] Follow / unfollow persisted; feed = followed accounts only (Home rail follow is local state now)
- [ ] Likes, comments, saves, reposts persisted (local state in `Post` now)
- [ ] Feed pagination + new-posts indicator

### Tests (domain is the core)
- [ ] Pick the runner: `node:test` (zero deps, TS via type stripping) vs Vitest; record decision
- [ ] Test suite for `shared/src/domain`: journal, session (sets, validation, timers, finish), plan, rankeds + standards, achievements, body, dates, catalog, authRules
- [ ] Property-based tests for numeric rules (thresholds, 1RM, streaks) if a dep is justified
- [ ] Contract tests on the `api` package (fixtures match `ApiContract` + domain invariants)
- [ ] Run the suite in the GitHub Actions PR check (with typecheck)

### Ops
Webs (Expo web app + `web` landing) deploy through the Vercel Git integration; native apps build in GitHub Actions with Docker.
- [ ] Vercel dashboard: Framework Preset = Other; confirm `shared` workspace resolves with Root Directory `app`
- [ ] Vercel: second project for the `web` landing (Root Directory `web`, Next.js preset); preview deploys per PR on both
- [ ] Dockerfile for the Android build (Node 22 + JDK + Android SDK; `expo prebuild` → Gradle `assembleRelease`/`bundleRelease`), build from repo root so workspaces resolve
- [ ] GitHub Actions workflow: build the Docker image (cache layers), produce APK/AAB as artifacts; signing keystore from repo secrets
- [ ] iOS build job: Docker can't run Xcode → `macos-latest` runner (`expo prebuild` + `xcodebuild`), certs/profiles from secrets
- [ ] CI on PRs: `npm run typecheck`, `npm run lint`, `npm run format:check` (+ `expo-doctor`) before the build jobs
- [ ] Android smoke test (`npm run android`)

## Later
- [ ] Challenges (§8), removed from the MVP in Dec 2026: hub My / Discover / Invitations / Completed + detail page; join / leave / create; progress derived from saved activities. Old Discover list + fixture in git history
- [ ] Real video for Rankeds: pick/record + upload (expo-image-picker + Storage); now `video` is a flag toggled on the session page
- [ ] Fake-video reports → moderation: link a post's video to its Journal entry, drop the mark when a report is upheld, notify the owner (now reports are only stored)
- [ ] Full Rankeds validation if reports aren't enough (§5.5, §7.7, §7.8): review queue, statuses, appeals (old code in git history, Dec 2026)
- [ ] Bodyweight log so strength marks use the bodyweight at the date of the lift (now: current competitor bodyweight)
- [ ] Real video playback in posts (`expo-video`): muted, one player at a time
- [ ] Unread count on the Notifications sidebar item / bell (dot is hard-coded now)
- [ ] Subscription screen (labelled demo, no charge) (§15)
- [ ] Wearable / GPX imports (§6.12)
- [ ] Spanish / Catalan localisation (§14.1)
