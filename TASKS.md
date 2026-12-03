# Tasks

Spec: [`docs/design/`](docs/design/README.md) (§ = section in the spec).
**Current focus: design / frontend on mock data.** Backend, database and tests wait until the design phases are done.
When a part is complete, remove its tasks here **and** its section from `docs/design/` (the code is the record from then on).
Order: Home done → Journal → Explore (Discover · Rankeds · Review in one tab, done as structure) → identity/social → privacy/a11y → extras.
Code rules for every component: see CLAUDE.md › Components (no comments in templates, logic in hooks, all text through i18n).

## 0. Code review (apply the component rules everywhere)
- [ ] i18n setup: `t('key')` + one dictionary per language (en first, then es); locale from the device, switch in Settings. Decide lib (expo-localization + own `t()` vs i18next) before starting
- [ ] Move every user-facing string out of components into the dictionaries
- [ ] Per screen/organism: move logic out of JSX into a `useX()` hook (or `shared/domain` when it's a business rule); template keeps only render + simple ifs
- [ ] Remove comments inside JSX templates (keep the one-line header comment above each component)
- [ ] Review pass, one folder at a time: routes → organisms → molecules → atoms. Done: Home, Journal (+ workout, session detail), Explore. Left: profile, u/[handle], notifications, settings, login, templates, post, StoryViewer/TrainingSummary/RankInfo/ReviewCard/ExerciseModal


## 1. Explore (§5) — one tab: Discover · Rankeds · Review (`/explore?tab=`)
- [ ] Vertical 9:16 video feed with like / vote / save / share rail (§5.2)
- [ ] Recommended / Top Voted / Recent + filters (§5.2)
- [ ] Browse: Trending, Community Favorites, Workouts, Athletes, Open Challenges, Community Posts (§5.3)
- [ ] Unified search across athletes, exercises, routines, posts, tags (§5.4)
- [ ] Review segment: Approve / Reject / Unable to assess / Report (reason required), no self/duplicate votes (§5.5)

## 2. Journal (§6)
- [ ] Log leftovers: desktop two-column (calendar | day), date/type history filters, "Set rest day" from the calendar (§6.1, §6.2)
- [ ] Active workout leftovers: ±2.5 kg quick buttons, warm-up/drop set types, supersets, search in Start sheet (§6.2, §6.4)
- [ ] Library leftovers: edit custom exercise, sport filter, prior records/history + related tutorials in exercise details, replace exercise in a workout (§6.4, §6.6)
- [ ] Finish leftovers: achievement candidates, "Save as routine", "Submit to Rankeds" after save (§6.7)
- [ ] Detail leftovers: edit logged sets (now only title/feeling/note), tap-to-inspect bars, metric selector (best load / est. 1RM) on the comparison chart, pace-based % of best for cardio (§6.8)
- [ ] Saved leftovers: folders, Move/Share in the card menu, delete option "keep snapshots on planned days", reschedule / mark skipped for a missed planned day, weekly goal independent of streak, drag to reorder (§6.9)
- [ ] Progress filters (period/sport/exercise) on real data (§6.10)
- [ ] Goals CRUD (§6.11)
- [ ] Cardio: manual entry + labelled synthetic-GPS demo (§6.12)

## 3. Rankeds (§7) — lives in Explore › Rankeds
- [ ] Replace DOTS / 8-tier `domain/ranking` with spec model: 6 tiers (Initiate→Titan), per-event thresholds (§7.1, §7.6)
- [ ] Load Appendix A as data (765 records, `provisional-v1`) + validation check (counts, monotonic, open class)
- [ ] Tier calculation: strength by division + bodyweight category, cardio by time; equality qualifies (§7.6)
- [ ] Rank emblems ×6, legible at 20–120 px (§7.2)
- [ ] Rankeds overview: top-3 ranks, disciplines, next threshold (§7.3)
- [ ] Event page: Overview / Leaderboard / Standards / My History + Rank Calculator (§7.5)
- [ ] Submission flow from a Journal result, video for Diamond/Titan (§7.7)
- [ ] Validation state machine + labelled demo admin approval (§7.8)
- [ ] Leaderboard scopes Friends / Global / Territorial + filters, shared ranks on ties (§7.9)
- [ ] Duels (§7.10)
- [ ] Promotion celebration + share card (§7.11)

## 4. Challenges (§8)
- [ ] Hub: My / Discover / Invitations / Completed; detail page (§8.1, §8.2)
- [ ] Join / leave / create; progress derived from saved activities (§8.3)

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

## 7. Chat & communities (§11)
Out of v1: chat screen removed (old version: `git show be441a9:"app/src/ui/routes/(tabs)/messages.js"`). `api` conversations contract + fixtures kept.
- [ ] DM list + conversation: drafts, failed/retry, shared cards (§11.1, §11.2)
- [ ] New message / new group (§11.3)
- [ ] Communities with channels and roles (§11.4)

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
- [ ] Server-side logic (ranking, achievements, validation) as Postgres/Edge Functions reusing `shared/domain` (Deno import map)
- [ ] Realtime for messages + notifications
- [ ] Follow / unfollow persisted; feed = followed accounts only (Home rail follow is local state now)
- [ ] Likes, comments, saves, reposts persisted (local state in `Post` now)
- [ ] Feed pagination + new-posts indicator

### Tests
- [ ] Unit tests on `shared/domain` + `api` (when the MVP no-tests rule is lifted)

### Ops
- [ ] Vercel dashboard: Framework Preset = Other; confirm `shared` workspace resolves with Root Directory `app`
- [ ] Android smoke test (`npm run android`)

## Later
- [ ] Real video playback in posts (`expo-video`): muted, one player at a time
- [ ] Unread count on the Notifications sidebar item / bell (dot is hard-coded now)
- [ ] Subscription screen (labelled demo, no charge) (§15)
- [ ] Wearable / GPX imports (§6.12)
- [ ] Spanish / Catalan localisation (§14.1)
