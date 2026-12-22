# Design system and navigation

## 2. Design direction — visual quality is non-negotiable

### 2.1 Brand identity

Use the supplied clean temple/path SVG as the official mark. Maintain its exact geometry and proportions, use the cream mark on dark backgrounds and ensure adequate clear space. Do not put an unnecessary black rectangle behind the transparent mark. Use a wordmark in uppercase with considered letter spacing. Use the symbol alone in compact navigation, favicon and small app icons. Use the symbol plus wordmark in the desktop sidebar and onboarding. A restrained Greek-inspired geometric motif is suitable for rank emblems and achievement artwork; do not fill the app with columns, laurel wreaths or classical illustration.

### 2.2 Visual language

Dark mode first, black and cream — no green palette. Create an editorial, athletic, premium consumer product: true-black canvas, neutral (untinted) grey surfaces, cream typography, a monochrome cream action colour with black ink, colourful sports imagery, and distinct metallic rank colours. Colour comes from content (photos, sport tags, rank metals), not from chrome. Avoid the generic admin-dashboard look: no oversized welcome panels, repeated KPI boxes on Home, huge gradients, rows of pills for every attribute, thick borders, neon gaming effects or unnecessary text. Reserve expressive design for actual sporting content, videos and rank/achievement celebrations. Use real-looking sports photography and intentional negative space. Prefer one strong focal point per viewport. The interface should feel active, not empty, while still being readable.

Semantic tokens (source of truth: `app/src/ui/theme.js`):

| Token | Value | Use |
|---|---|---|
| canvas (`bg`) | #000000 | Main background (true black, OLED-friendly) |
| navigation (`bgElevated`) | #0A0A0A | Sidebar, top bars, tab bar |
| surface | #121212 | Cards, controls, drawers |
| elevated (`surface2`) | #1A1A1A | Dialogs, inputs, selected groups |
| border | #222222 | Hairline separators |
| border-strong | #333333 | Emphasised outlines |
| text-primary | #F5F3EE | Main text (cream, matches logo mark) |
| text-secondary (`textMuted`) | #A3A3A3 | Captions and metadata |
| text-dim | #8C8C8C | Timestamps, tertiary (≥4.5:1 on every surface) |
| accent | #F5F3EE | Primary action, selected state, progress — cream on black |
| accent-ink | #000000 | Text/icons on accent |
| success | #6FCF97 | Confirmed/valid states only, never as brand colour |
| danger | #E87979 | Errors and destructive confirmation |
| warning | #E4B66B | Pending or caution |
| info (`secondary`) | #83B7DD | Informational state |

Use black text on the cream primary button. Separate surfaces by step in grey and hairline borders, not shadows or tints. Check contrast rather than assuming every grey is accessible. Use separate rank colours and labels; never communicate status only through colour. Avoid solid coloured cards for every metric. Support optional light mode later through semantic tokens, without doubling the design scope.

### 2.3 Typography, spacing and grids

Choose Inter, Geist or Manrope, using a reliable local/system fallback. Use roughly 12–13 px metadata, 14–16 px body text, 18–22 px compact section titles and 24–32 px major screen titles. Numbers can be larger on sports summaries, never at the expense of context. Use tabular numbers for weights, times and ranks. On small screens use legible touch-friendly sizing. Use a 4/8 px spacing system, 12–16 px control spacing, 16–24 px section spacing. Prefer subtle 8–14 px radii; circle avatars only, no indiscriminate pill shapes. Use a consistent thin-stroke icon set, filled active icons where meaningful, and text labels or accessible names for actions.

### 2.4 Responsive layout contract

Desktop (1440 px reference): 216–232 px persistent left navigation; Home's centre feed approximately 600–680 px with a 280–320 px right rail when space permits, aligned near the top. Do not centre a 1200 px-wide post. On Journal/Rankeds the main area may use more width for data tables and charts. On Explore use a portrait media stage with supporting context or a scrollable discovery library; never force portrait video to fill a landscape desktop. On medium width collapse the right rail first; preserve access to its content via a sheet or secondary sections. On mobile (390 px target), use compact top app bars, safe-area bottom navigation, full-width media with small gutters, keyboard-aware inputs, and sheets instead of cramped desktop modals. No horizontal page overflow except purposeful routine carousels and explicitly scrollable data tables. Test 360, 390, 430, 768, 1024, 1280 and 1440 px. Keep tap targets about 44 px when practical. Respect safe area and browser zoom. Don't force fixed height on content with variable text.

### 2.5 Component states and motion

Build reusable: AppShell, TopBar, SideNav, BottomNav, Avatar, StoryPreview, StoryViewer, Post, MediaGallery, VideoPlayer, ActionBar, CommentThread, WorkoutSummary, RoutePreview, RankEmblem, AchievementBadge, ChallengeProgress, FilterSheet, SearchResult, ExerciseRow, SetRow, Timer, Chart, Toast, ConfirmDialog, EmptyState, Skeleton, OfflineBanner, ErrorState, NotificationRow, MessageBubble, PermissionPrompt. Each interactive component needs default/hover/focus/pressed/disabled/loading/success/error states as appropriate. For optimistic likes or saves, revert on simulated failure and explain. Use 120–240 ms transitions; reduced-motion mode disables nonessential animation. Rest timer must remain legible. Rank celebration may use a brief emblem reveal; never interrupt a set entry or require dismissing many popups. Use consistent feedback: toast for reversible action, inline validation for form issues, dialog for destructive or irreversible actions, full-screen state for an entire unavailable feature.

### 2.6 Media direction

Use distinct, realistic, appropriately licensed or synthetic illustrative sports media. Include female and male athletes, different ages of adults, physiques and training levels. Show gym lifts, calisthenics, climbing or outdoor activity in general content, runners, cycling and strongman scenes. Mix portraits, close-ups, candid action, equipment and route visuals. No repeated stock image across all cards. Use real playable demonstration clips if the environment supports them; if only stills are possible, label those as previews and do not display a nonfunctional play icon as though it plays. Provide poster, duration, mute, pause, replay, captions, error fallback and aspect ratio. Reserve the supplied logo for brand assets, not fake media. Create demo map previews with synthetic routes, not actual private locations.

## 3. Application structure, routes and navigation

Desktop nav: Home, Explore, Journal, Rankeds, Chat, Profile; footer Settings and account switcher if useful. Mobile bottom bar: Home, Explore, Journal (central, equally usable), Rankeds, Profile; Chat and Notifications in top bar with small unread indicators. Do not remove Chat from mobile; allow one tap from Home/Profile and maintain its own route. Active training remains visible via a compact resume strip above navigation, not a blocking modal. Use back navigation to preserve search terms, filters, scroll position and selected date. Deep links should restore a valid view or show a meaningful unavailable state.

| Route / state | Purpose | Important entry points |
|---|---|---|
| /home | Followed-athlete feed | Home nav, follow action |
| /post/:id | Post detail/comments | Feed, notifications, chat |
| /explore | Discover video and browse categories | Explore nav, empty feed |
| /explore/videos/:id | Immersive video | Search, trends, related video |
| /explore/trending/:tag | Topic | Trending strip, hashtags |
| /explore/routines/:id | Shared routine detail | Video, search, creator |
| /explore/reviews | Competitive review queue | Explore review entry, notifications |
| /search | Unified search | Explore top, desktop search |
| /journal/log | Calendar/history | Journal nav |
| /journal/workout/new or /active | Start/resume workout | Log, Saved, routine |
| /journal/workout/:id | Completed workout | Log date, authorised shared summary |
| /journal/saved | Routines/planner | Journal tabs, saved routine |
| /journal/routines/:id/edit | Routine editor | Saved |
| /journal/progress | Analytics and goals | Journal tabs, workout summary |
| /journal/exercises/:id | Exercise history and records | Workout row, Progress |
| /journal/activity/new | Cardio recording | Journal start menu |
| /rankeds | Competition overview | Nav, profile |
| /rankeds/:sport/:event | Event page, threshold and board | Rank cards |
| /rankeds/submit | Voluntary mark submission | Eligible Journal result |
| /rankeds/submissions/:id | Review status | Notifications, Rankeds |
| /rankeds/duels/:id | Duel | Invite, chat, Rankeds |
| /challenges/:id | Challenge detail | Explore/Home/community |
| /profile/:handle | Athlete profile | Avatars, search, boards |
| /profile/me/edit | Edit profile | Own profile |
| /profile/me/create | Publication composer | Own profile |
| /profile/me/achievements | Complete achievement collection | Profile tab |
| /profile/me/saved | Private saved content | Profile menu |
| /chat | Conversation list | Top bar/nav |
| /chat/:id | Conversation detail | List, notifications |
| /communities/:id | Community and channels | Chat, Explore |
| /notifications | Notification centre | Header bell |
| /settings | Settings and privacy | Own profile/nav |
| /onboarding | Optional demo onboarding | First visit, reset |

Route names are proposals; implement equivalent navigation in the supported environment. Maintain a single source of truth for active route and data. A modal must not trap the user after its underlying item is removed or permissions change.

