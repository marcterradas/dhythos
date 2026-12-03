# Fitness Journal — project context

Prototype of a social network built around a fitness journal: users log workouts, share them as posts/stories, follow each other, and climb a strength ranking.

Product/design spec (DYTHOS brief): `docs/design/` (index in its README; code comments `brief §N` refer to it). Task tracker: `TASKS.md`. **Focus now: design/frontend on mock data**; backend, DB and tests come after. When a part is done, delete its tasks from `TASKS.md` and its section from `docs/design/`.

## Status (Nov 2026)
- Owner is a Vue developer learning React — prefer plain, readable React (function components + hooks), explain React-specific idioms when non-obvious.
- **Frontend prototype done on mock data.** All views of the old Vue 3 web prototype (git `7120d70`) ported to React Native (Expo), running on web + iOS (+ Android untested). Old source: `git show 7120d70:app/src/views/<View>.vue`.
- **Architecture:** hexagonal (see below). Every screen goes through `api.getX()` + `domain`; the app holds no fixtures. Data lives in the root `api/` workspace (in-memory fixtures for now).
- **Deploy:** Vercel project `fitness-journal-app`, Root Directory `app`, Node 22. `app/vercel.json` builds with `npm run build:web` (`expo export --platform web` → `dist`, SPA rewrite). `vercel.json` committed + pushed. Check in Vercel dashboard: Framework Preset must be Other (old Vite preset ran `vite build` → failed). Verify the install resolves the `shared` workspace symlink with Root Directory `app` (if not, install from repo root).
- No real backend yet: `api/` serves fixtures in-process. No tests yet (domain test suite planned, see Testing). Storybook set up (root `storybook/` workspace); base components are `.tsx` with stories, organisms/templates/routes still `.js`.

## After the design phase: real API
1. **Choose the backend service.** Leading candidate: **Supabase** (Postgres + Auth + Storage + Realtime, `@supabase/supabase-js` works in Expo/web). Compare briefly against alternatives (e.g. Firebase, PocketBase, own Node API) on: relational fit for social data (follows, likes, comments, leaderboards), auth (email + Google/Apple), media storage (workout videos/images), realtime (messages, notifications), row-level security, free tier, lock-in, offline.
2. Model the schema from `ApiContract` (`shared/src/api.ts`) + fixtures in `api/src/data/` (users, follows, journal entries, saved workouts, weekly plans, posts/stories, notifications, conversations/messages).
3. Replace each function body in `api/src/index.ts` with a Supabase query (same signatures; `tsc` checks via `ApiContract`). Keep the fixture version reachable for offline dev.
4. Server-only logic → Postgres functions / Edge Functions. Ranking/achievements stay in `domain/` (shared with any server code).

## Stack
- npm workspaces: `app` (frontend), `storybook` (docs: Storybook 11 + `@storybook/react-native-web-vite`, config in `storybook/.storybook/`, stories in `storybook/stories/base/X.stories.tsx` (import components by `@/ui/components/...`; type-checked by `npm run typecheck`), later `web` and MDX pages for `api`/`shared/domain`; `expo-router` is aliased to a stub `Link` there), `web` (landing page: Next.js 16, plain JS, App Router, still the default create-next-app template; run `npm run web`), `api` (backend: contract functions on fixtures, Supabase next), `shared/` (`shared`: shared TS types + domain, see below).
- **TypeScript**, adopted incrementally: new code in `.ts/.tsx`, existing `.js` converted when touched (`allowJs`). `npm run typecheck` from root. Shared data shapes live in `shared/src/types.ts` (`import type { User } from 'shared/types'`).
- `app`: Expo SDK 58 + React Native 0.88 + React 19, JS migrating to TypeScript. One codebase for iOS, Android and web (`react-native-web`).
- **Minimal dependencies.** Justify every new one. Always add with `npx expo install <pkg>` (SDK-compatible versions).
- Styling: `StyleSheet` from react-native. No UI kit, no CSS-in-JS lib.
- Navigation: Expo Router. Extra deps: expo-router (+ safe-area-context, screens, linking, constants), @expo/vector-icons (Ionicons).
- No SVG lib: charts, rings, heatmaps are built from Views. Upgrade path: react-native-svg.
- Expo APIs change every SDK — read `app/AGENTS.md` and versioned docs before using any Expo API.

## Architecture: hexagonal (ports & adapters)
The core lives in `shared/` and is shared by every side; adapters live in each workspace.

```
shared/src/            core: types.ts (data shapes) + domain/ (business rules)
shared/src/api.ts      the port: ApiContract (every getX/setX function, typed)
app/src/api/           app's door: `api: ApiContract = backend` (imports the `api` package)
app/src/ui/            React
api/src/               backend: getX() functions on fixtures now, Supabase next; imports shared
```

Dependencies point inward: `ui → api`, `ui → shared`, `api adapters → shared`. `shared` depends on nothing.

**`shared` rules**
- Pure only: no React, no `fetch`, no Supabase, no Expo, no IO. Needs one of those → it's an adapter, keep it in `app`/`api`.
- Adapters never go in `shared` (mock data, HTTP client, DB queries stay on their side).
- Business rules only. Platform/UI logic stays local (e.g. pure UI navigation stays in `app/src/ui`).
- Same rule on both sides: client validates for instant feedback, server re-runs the same domain validation (never trust the client). Ranking/achievements are computed server-side with the same functions the app uses to preview them.
- Imports itself by package name (`shared/domain/x`), never `@/` → runs in plain Node, unit-test without setup.
- The port is typed in `shared/api.ts` (`ApiContract`, flat functions: `getExercises()`, `getRankeds()`…). `app/src/api/index.ts` declares `api: ApiContract` → `tsc` fails if the backend drifts.
- Caveat: Supabase Edge Functions run on Deno → importing `shared` there needs an import map or bundling step.

**Folders**
- `shared/src/domain/` (was `app/src/domain`) — journal, session, plan (routines + weekly rules/exceptions) (active workout: set model, validation, timers, finish), rankeds (+ standards = Appendix A data: tiers, boards; marks derived from Journal entries with video via `marksFrom`, no submission/review in the MVP; fake videos are reported from the feed), achievements, body, dates, catalog, authRules.
- `app/src/api/index.ts` — the app's only data import: `import * as backend from 'api'; export const api: ApiContract = backend`. Switch backend here.
- Root `api/` workspace (package `api`, TypeScript) — the backend. `src/index.ts` = every contract function (async, plain JSON); `src/data/*.ts` = typed fixtures (the fake db); `src/respond.ts` = latency + copies (screens can't mutate the "db"); `assets/exercises/` = exercise images (bundled via `require`; real backend serves URLs). Inside `api/` imports are relative (package exports only `.`, so the app can't reach fixtures).
- `ui/` — the whole frontend, React only.
  - `routes/` — Expo Router screens (set via `app.json` plugin option `"root": "src/ui/routes"`). Kept thin: a module-level `loadX()` (API calls + domain derivations) → `useLoad(loadX)`, UI-only state (tabs, open sheets), actions = validate with domain → call `api` → `reload()`. No business logic, no fixture imports. Param-dependent loader: `useLoad(useCallback(() => loadX(param), [param]))`.
  - `components/` — atomic design, one component per file, all re-exported from `components/index.js` (routes: `import { Text, Card } from '@/ui/components'`; inside components import the file directly, `@/ui/components/base/Text`, never the barrel, to avoid cycles).
    - `base/` the design system, one folder: Text (variants h1/h2/h3/body/small/muted/dim/label/overline), Row, Icon, IconButton, Avatar, Button, Card, Chip, Badge, Input, SportIcon, RankEmblem, Wordmark, Stat, StatRow, BarRow, SectionTitle, EmptyState, Tabs, Toast, UserLink, Dialog, Sheet, ProgressRing, AchievementTile, ExerciseTable, JournalEntry. Props in `components/types.ts`.
    - `organisms/` feature blocks (Post, Leaderboard, StoryViewer, AppHeader, ...); feature sections in `organisms/<feature>/` (journal).
    - `templates/` Screen.
    - Rules: organisms get data via props from the route too (Post `me`, Leaderboard boards, TrainingSummary `entries`). Base components take data via props only (no api/fixtures; navigation only as an `href`) → Storybook-ready. Screens compose base components; no hand-rolled text styles (use `Text` variants). Styling stays `StyleSheet` (Tailwind/NativeWind deferred — swap inside base components if ever).
  - `hooks/` — `useLoad` (runs loader on focus, `reload()`), `useToast`, `useActiveWorkout` (running workout for layouts), plus one `useX` per screen/organism holding its state, derivations and actions (`useJournal`, `useWorkout`, `usePost`, `useExplore`, …): the component only renders what the hook returns. `theme.js` tokens (+ `sportColor`; colors are UI, never in domain/data).

**Reference screen:** Journal (`ui/routes/(tabs)/journal.js`, `ui/components/organisms/journal/`, `domain/journal.js`). All screens follow it.

## Run
- From root: `npm run webapp` (Expo app in browser) | `npm run ios` | `npm run android` | `npm run web` (Next landing page) | `npm run storybook` (component docs on :6006) | `npm run typecheck` | `npm run lint` | `npm run format` (ios needs Xcode + simulator, android needs Android Studio + emulator, or scan the QR with Expo Go).
- Sanity check: `cd app && npx expo-doctor`.

## Conventions
- Lint + format: ESLint 9 flat config at root (`eslint-config-expo` + `eslint-config-prettier`, covers app/api/shared/storybook; `web` keeps its own Next config). Prettier formats (no semicolons, single quotes, width 120); never hand-format. Husky pre-commit runs lint-staged (`eslint --fix` + `prettier --write` on staged files): a commit touching a file with lint errors fails until they're fixed.
- No relative imports: `@/` = `app/src`, `@assets/` = `app/assets`, `shared/` = `shared/` (root). Package name `shared` is a placeholder; renaming = find/replace `'shared/`.
- Versions: keep the range `npx expo install` writes (`~` = patch only; Expo packages are tied to the SDK, TS minors can add errors). Workspace deps use `"*"`.
- Laziest working solution; mark simplifications with `ponytail:` comments.

## Components (every component, new and existing)
- **Documentation lives in Storybook, not in comments.** Every component gets a `storybook/stories/base/X.stories.tsx` (variants/states as stories; component description in `parameters.docs.description.component`; docs page autogenerated from the props). No comments in components; JSDoc only where a prop or hook needs context its type can't express.
- **Typed with TypeScript.** Components are `.tsx`; atom/molecule props live in `ui/components/types.ts` (`XProps` + preset unions like `ButtonSize`), imported as `import type { XProps as Props } from '@/ui/components/types'` (Storybook docs read them from there). Convert `.js` components when touched.
- **Fixed parameters only (base components).** They are the design system: props are enums/tokens (`variant`, `size: 'sm' | 'md'…`, `tone` from `theme.tone`), never `style`, raw colours or numeric sizes. Layout around a component (margins, flex, widths) lives in a `View` of the caller; stretching in a row = `fill`.
- **No logic in templates.** JSX only renders: values, simple conditionals (`a && <X/>`, `a ? <X/> : <Y/>`) and `.map`. Derivations, formatting, handlers, state → a `useX()` hook next to the component (UI logic) or `shared/domain` (business rules). Hooks and domain are what we unit-test.
- **i18n:** the app ships in more than one language. No hard-coded user-facing strings in components: `const t = useT()` then `t('key', { var })` (own zero-dep `ui/i18n/`: `en.ts` is the source of keys, other languages `Partial`, fall back to en; `t` outside React; `getLocale()` for `Intl`). Language follows the device, switch in Settings.
- Dates/numbers formatted with `Intl` using the active locale, never fixed `'en-US'`.
- **Mobile first.** Tokens in `ui/theme.js` (primitives → modular scale `baseSize · ratio^n` → semantic, like the portfolio's tokens.css). Never hard-code a `fontSize` or colour: use `fs`/`colors`; `fs.xs` (13) is the floor. Anything tappable with text is a `Button` (bordered, `href` for navigation, ≥ 44px target), never underlined text.

## Testing
- **Core: test suite on `shared/src/domain`** (pure, runs in plain Node, no setup). Every business rule (validation, ranking/standards, achievements, plan rules, dates) has tests; new domain code comes with them.
- Beyond unit tests, where they pay off: property-based tests for numeric rules (ranking thresholds, 1RM, streaks), contract tests on the `api` package (fixtures satisfy `ApiContract` shapes + domain invariants).
- UI is covered by Storybook stories, not UI tests; logic lives in hooks/domain so it's testable there.
