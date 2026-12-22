# Fitness Journal — project context

Prototype of a social network built around a fitness journal: users log workouts, share them as posts/stories, follow each other, and climb a strength ranking.

Product/design spec (DYTHOS brief): `docs/design/` (index in its README; code comments `brief §N` refer to it). Task tracker: `TASKS.md`. **Focus now: design/frontend on mock data**; backend, DB and tests come after. When a part is done, delete its tasks from `TASKS.md` and its section from `docs/design/`.

## Status (Nov 2026)
- Owner is a Vue developer learning React — prefer plain, readable React (function components + hooks), explain React-specific idioms when non-obvious.
- **Frontend prototype done on mock data.** All views of the old Vue 3 web prototype (git `7120d70`) ported to React Native (Expo), running on web + iOS (+ Android untested). Old source: `git show 7120d70:app/src/views/<View>.vue`.
- **Deploy:** Vercel project `fitness-journal-app`, Root Directory `app`, Node 22. `app/vercel.json` builds with `npm run build:web` (`expo export --platform web` → `dist`, SPA rewrite). `vercel.json` committed + pushed. Check in Vercel dashboard: Framework Preset must be Other (old Vite preset ran `vite build` → failed). Verify the install resolves the `shared` workspace symlink with Root Directory `app` (if not, install from repo root).
- No real backend yet: `api/` serves fixtures in-process. No tests yet (domain test suite planned, see Testing). Base components are `.tsx` with stories, organisms/templates/routes still `.js`.

## After the design phase: real API
Leading candidate **Supabase**. The plan (compare, schema from `ApiContract`, swap each `api/src/index.ts` body keeping the same signatures, server logic reusing `shared/domain`) is tracked in `TASKS.md` › After design.

## Stack
- npm workspaces: `app` (frontend), `storybook` (Storybook 11 + `@storybook/react-native-web-vite`: component stories in `stories/base/`, logic docs as MDX in `docs/`, see Documentation below), `web` (landing page: Next.js 16, plain JS, App Router, still the default create-next-app template; run `npm run web`), `api` (backend: contract functions on fixtures, Supabase next), `shared/` (`shared`: shared TS types + domain, see Documentation).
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

**Non-negotiables** (details in Architecture.mdx): dependencies point inward (`ui → api`, `ui → shared`, `api → shared`); `shared` is pure (no React/Expo/IO, imports itself by package name); the client validates and the api re-runs the same domain function; domain returns error codes, the UI translates them.

## Run
- From root: `npm run webapp` (Expo app in browser) | `npm run ios` | `npm run android` | `npm run web` (Next landing page) | `npm run storybook` (component docs on :6006) | `npm run typecheck` | `npm run lint` | `npm run format` (ios needs Xcode + simulator, android needs Android Studio + emulator, or scan the QR with Expo Go).
- Sanity check: `cd app && npx expo-doctor`.

## Conventions
- Lint + format: ESLint 9 flat config at root (`eslint-config-expo` + `eslint-config-prettier`, covers app/api/shared/storybook; `web` keeps its own Next config). Prettier formats (no semicolons, single quotes, width 120); never hand-format. Husky pre-commit runs lint-staged (`eslint --fix` + `prettier --write` on staged files): a commit touching a file with lint errors fails until they're fixed.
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
- Beyond unit tests, where they pay off: property-based tests for numeric rules (ranking thresholds, 1RM, streaks), contract tests on the `api` package (fixtures satisfy `ApiContract` shapes + domain invariants).
- UI is covered by Storybook stories, not UI tests; logic lives in hooks/domain so it's testable there.
