# Fitness Journal — project context

Prototype of a social network built around a fitness journal: users log workouts, share them as posts/stories, follow each other, and climb a strength ranking.

Product/design spec (DYTHOS brief): `docs/design/` (index in its README; code comments `brief §N` refer to it). Task tracker: `TASKS.md`. **Focus now: the backend** (Supabase, plan in `TASKS.md`); the test phase comes after. When a part is done, delete its tasks from `TASKS.md` and its section from `docs/design/`.

## Status (Nov 2026)
- Owner is a Vue developer learning React — prefer plain, readable React (function components + hooks), explain React-specific idioms when non-obvious.
- **Frontend prototype done on mock data.** All views of the old Vue 3 web prototype (git `7120d70`) ported to React Native (Expo), running on web + iOS (+ Android untested). Old source: `git show 7120d70:app/src/views/<View>.vue`.
- **Deploy:** Vercel project `fitness-journal-app`, Root Directory `app`, Node 22. `app/vercel.json` builds with `npm run build:web` (`expo export --platform web` → `dist`, SPA rewrite). `vercel.json` committed + pushed. Check in Vercel dashboard: Framework Preset must be Other (old Vite preset ran `vite build` → failed). Verify the install resolves the `shared` workspace symlink with Root Directory `app` (if not, install from repo root).
- Accounts, my training (journal, goals, routines, plan), profiles (public or private), follows, posts (photos), workout videos, notifications and the exercise catalogue (read only: new ones go in a migration) are real (`adapters/supabase`). Public routines, Rankeds and messages still run in memory (`adapters/memory`), Rankeds empty. Few tests yet (`npm test`; full suite planned, see Testing). Base components are `.tsx` with stories, organisms/templates/routes still `.js`.

## Backend (decided Dec 2026)
**Supabase** (Postgres + Auth + Storage), relational, with `jsonb` for the logged sets of a workout. **No server of our own**: the app calls Supabase through the hexagonal layers in `app/src/api` (use cases → ports → adapters). Row Level Security guards privacy and ownership. The root folder `api/` holds the database: `api/supabase/migrations` (tables, access rules; the CLI needs that folder name) and `api/tests` (who can do what, on an in-process Postgres). **A change to the database is always a new migration, never an edit of a pushed one or a click in the dashboard**, and every new table ships with RLS, explicit grants and a test. **The database is only changed by CI/CD, never from a terminal**: there are no push commands on purpose. Local check: `npm run db:test`. CI (`.github/workflows/ci.yml`) checks every PR and pushes new migrations when `main` changes, in parallel with the Vercel deploy: a migration must keep the previous app version working (add first, remove in a later release). App config in `app/.env` (public values only, see `.env.example`). `web` stays a landing page, unrelated to the api. Steps: `TASKS.md`.

## Stack
- npm workspaces: `app` (frontend), `storybook` (Storybook 11 + `@storybook/react-native-web-vite`: component stories in `stories/base/`, logic docs as MDX in `docs/`, see Documentation below), `web` (landing page: Next.js 16, plain JS, App Router, still the default create-next-app template; run `npm run web`), `api` (database: migrations + access tests), `shared/` (`shared`: shared TS types + domain, see Documentation).
- **TypeScript**, adopted incrementally: new code in `.ts/.tsx`, existing `.js` converted when touched (`allowJs`). `npm run typecheck` from root. Shared data shapes live in `shared/src/types.ts` (`import type { User } from 'shared/types'`).
- `app`: Expo SDK 58 + React Native 0.88 + React 19, JS migrating to TypeScript. One codebase for iOS, Android and web (`react-native-web`).
- **Minimal dependencies.** Justify every new one. Add app deps with `npx expo install <pkg>` (SDK-compatible versions); other workspaces use `npm install -D --workspace=<ws>`.
- Styling: `StyleSheet` from react-native. No UI kit, no CSS-in-JS lib.
- Navigation: Expo Router. Extra deps: expo-router (+ safe-area-context, screens, linking, constants), @expo/vector-icons (Ionicons).
- No SVG lib: charts, rings, heatmaps are built from Views. Upgrade path: react-native-svg.
- Expo APIs change every SDK — read `app/AGENTS.md` and versioned docs before using any Expo API.

## Documentation (read before changing a screen)
The project's living docs are the Storybook **Logic** pages (`npm run storybook`, or read the MDX directly). They are the single source for how the code works; this file only keeps rules.
- `storybook/docs/Architecture.mdx`: hexagonal layout (ports & adapters), folder map, `shared` rules, how a screen loads and acts (`useLoad`, validate → api → reload), error codes, i18n (`useT`), where new code goes.
- `storybook/docs/Home.mdx`, `Journal.mdx`, `Workout.mdx`: the business logic of each screen in plain language for any reader: what the user can do, the rules and why, limits of the prototype. **No code, file or function names** there (code lives only in Architecture.mdx).
- `storybook/docs/live.tsx`: tables computed by the real domain functions, so the docs can't drift. Prefer a live example over hand-written values.
- When you change behaviour documented there, update the page in the same change. New screens get a Logic page.
- No `remark-gfm`: Markdown tables don't render in this MDX. Use lists, or the JSX `Table` in `live.tsx` for computed data. In Storybook `expo-router` is aliased to a stub `Link`.

**Non-negotiables** (details in Architecture.mdx): dependencies point inward (`ui → api`, `ui → shared`, `api → shared`); `shared` is pure (no React/Expo/IO, imports itself by package name); the use case re-runs the domain validation the form showed; only `app/src/api/adapters` knows a provider; every table has RLS; domain returns error codes, the UI translates them.

## Run
- From root: `npm run webapp` (Expo app in browser) | `npm run ios` | `npm run android` | `npm run web` (Next landing page) | `npm run storybook` (component docs on :6006) | `npm run typecheck` | `npm run lint` | `npm run format` (ios needs Xcode + simulator, android needs Android Studio + emulator, or scan the QR with Expo Go).
- Sanity check: `cd app && npx expo-doctor`.

## Conventions
- Lint + format: ESLint 9 flat config at root (`eslint-config-expo` + `eslint-config-prettier`, covers app/shared/storybook; `web` keeps its own Next config). Prettier formats (no semicolons, single quotes, width 120); never hand-format. Husky pre-commit runs lint-staged (`eslint --fix` + `prettier --write` on staged files): a commit touching a file with lint errors fails until they're fixed.
- No relative imports: `@/` = `app/src`, `@assets/` = `app/assets`, `shared/` = `shared/` (root). Package name `shared` is a placeholder; renaming = find/replace `'shared/`.
- Versions: keep the range `npx expo install` writes (`~` = patch only; Expo packages are tied to the SDK, TS minors can add errors). Workspace deps use `"*"`.
- Laziest working solution; mark simplifications with `ponytail:` comments.

## Components (every component, new and existing)
- **Documentation lives in Storybook, not in comments.** Every component gets a `storybook/stories/base/X.stories.tsx` (variants/states as stories; description in `parameters.docs.description.component`; import by `@/ui/components/...`; type-checked by `npm run typecheck`). Screen/hook logic goes in the Logic MDX pages. No comments in components; JSDoc only where a prop or hook needs context its type can't express.
- **Typed with TypeScript.** Components are `.tsx`; atom/molecule props live in `ui/components/types.ts` (`XProps` + preset unions like `ButtonSize`), imported as `import type { XProps as Props } from '@/ui/components/types'` (Storybook docs read them from there). Convert `.js` components when touched.
- **Fixed parameters only (base components).** They are the design system: props are enums/tokens (`variant`, `size: 'sm' | 'md'…`, `tone` from `theme.tonesOf`), never `style`, raw colours or numeric sizes. Layout around a component (margins, flex, widths) lives in a `View` of the caller; stretching in a row = `fill`.
- **Compose base components.** Screens and organisms build on `ui/components/base` (catalogue in Storybook); no hand-rolled text styles, use `Text` variants.
- **No logic in templates.** JSX only renders: values, simple conditionals (`a && <X/>`, `a ? <X/> : <Y/>`) and `.map`. Derivations, formatting, handlers, state → a `useX()` hook next to the component (UI logic) or `shared/domain` (business rules). Hooks and domain are what we unit-test.
- **i18n:** no hard-coded user-facing strings: `const t = useT()` + keys in `ui/i18n/en/<domain>.ts` (and `es/<domain>.ts`). Dates/numbers via `Intl` with `getLocale()`, never a fixed locale. How it works: Architecture.mdx › Text.
- **Styles use BEM keys**: one `st` sheet per file, `block`, `block__element`, `block--modifier` (`st['chip--active']`, `` st[`card--${variant}`] ``). Rules: Architecture.mdx › Styles: BEM.
- **Mobile first.** Tokens in `ui/theme.ts` (primitives → modular scale `baseSize · ratio^n` → semantic, like the portfolio's tokens.css). Never hard-code a `fontSize`, size or colour: use `fs`, `rem()`/`space`/`radius` (relative, like CSS rem; never raw dp except 0 and border widths) and colours from `useColors()`/`makeStyles()` (light + dark themes, see Architecture.mdx › Colours); `fs.xs` (13) is the floor. **Which control:** `Button` acts (one `primary` per view, a list of people never has primaries), `Select` filters (filled), `Segmented` picks one of 2–3 always visible, `Tabs` switches the parts of a screen, `Chip` is a combinable filter. On the web `hitSlop` and `accessibilityState` do nothing: use `HitArea` and `aria-*` (Architecture.mdx › Controls on the web). Anything tappable with text is a `Button` (bordered, `href` for navigation, ≥ 44px target), never underlined text.

## Testing
- **Core: test suite on `shared/src/domain`** (pure, runs in plain Node, no setup). Every business rule (validation, ranking/standards, achievements, plan rules, dates) has tests; new domain code comes with them.
- Beyond unit tests, where they pay off: property-based tests for numeric rules (ranking thresholds, 1RM, streaks), use cases (`app/src/api/usecases`) against small in-memory ports.
- UI is covered by Storybook stories, not UI tests; logic lives in hooks/domain so it's testable there.
