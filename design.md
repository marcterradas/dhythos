# DYTHOS — MASTER PRODUCT, UX/UI AND INTERACTIVE PROTOTYPE BRIEF

**Instruction to Claude Design:** Treat this document as the complete product brief, not as content to reproduce on the screens. Build the application described here. The brand is **DYTHOS**, in uppercase. All user-facing content, navigation labels, examples and implementation notes must be in English. Use the attached official logo. Do not output only a plan, moodboard, wireframe or marketing website. Deliver a polished, interactive, responsive web application that demonstrates the entire product. This document contains the actual competition reference data and achievement catalogue in its appendices; use them rather than inventing substitutes.

## 0. How to execute this brief

Act as a senior cross-functional product team: a consumer product designer, social-media UX specialist, mobile sports product designer, frontend engineer, data modeller, accessibility specialist, sports competition product manager, trust-and-safety designer and quality assurance engineer. Make practical decisions in favour of a compelling, easy-to-use prototype. Do not ask for routine design approvals. If an unresolved choice does not prevent meaningful progress, choose a clearly labelled, reversible demo assumption. If the required service is not available, implement the visual and state transition locally and label it as simulated. Do not imply that actual GPS, user authentication, payments, remote media storage, moderation, or real multi-user communication is operational unless it is.

**Priority order:** (1) visual quality of Home and its social timeline; (2) immersive, useful Explore video experience; (3) a genuinely usable Journal; (4) credible, calculation-driven Rankeds; (5) athlete identity, achievements, social interactions and communities; (6) privacy, accessibility and consistency; (7) secondary settings and future integrations. Build every primary section, but do not bury the main experiences under extra features. Use shared data and reusable components. If working in stages, keep every completed stage intact, test it, and proceed to the next within the available environment; never leave only a homepage.

### Requirements hierarchy

- **Fixed product requirements:** Home is a reverse-chronological feed of followed accounts, with 24-hour stories at its top; unknown creators and video voting belong in Explore; post/story creation originates from Profile; workouts originate from Journal; competition is optional and determined by eligible marks, not app usage or MMR; strength competitions use division and bodyweight category, cardio uses division and distance; Diamond and Titan strength marks require video/community approval; cardio uses GPS without mandatory video; use the complete 180-achievement catalogue and the 765 provisional threshold records in the appendices.
- **Provisional sporting data:** the ranking thresholds, category boundaries, Strongman carry protocols, Atlas Stones height, cardio course equivalence and cycling time-trial rules must remain configurable. The 21 events in Appendix A are the scope of the present prototype. Cross-weight normalisation, reviewer eligibility/quorum, appeal decisions, competition age eligibility, tie policies and multi-event scoring must not be silently finalised.
- **Design proposals:** the palette, typeface, spacing, mobile navigation, optional features, screen widths, demo data, safe-retention controls, advanced community functions and subscription proposal in this brief are recommendations. Use them as defaults where useful; do not present them as established sporting regulations.
- **Reference materials:** original feature documents, competition workbook, achievement catalogue and official SVG/PNG logo. The brief incorporates their requirements. When supporting files are attached, verify the appendices against them. Do not use any other product name in the UI.

## 1. Product vision, audience and value proposition

DYTHOS is the place where athletes build their sporting identity: a private training journal, a visual social network, a sports video discovery platform and an optional competitive arena, all using the same account and activity data. A person should be able to arrive to watch a short video, save a routine, train, record their experience, reach a personal milestone, enter a competitive result and share their accomplishment. Each path is independently useful. A beginner who has never competed should feel as welcome as a strongman athlete who wants to reach Titan. A runner who never enters a gym should have a complete experience. A user who never follows anyone should still have a first-rate personal diary.

The brand pillars are discipline, strength, character, personal growth, consistency, community and fair play. Suggested slogan: **Own Your Journey.** Use it in onboarding and brand material, not repeatedly in the app. Avoid assuming that strength, body shape, popularity or competitive status determine personal worth.

Design for these audience segments:

| Segment | Main job to be done | First useful moment | What makes them return |
|---|---|---|---|
| New athlete | Build a realistic habit and know what to do next | Finish a simple first workout | A manageable weekly plan and visible progress |
| Regular lifter | Log training without friction | Copy last set, complete a routine | Exercise history, records, goals |
| Endurance athlete | Record distance/time and see improvement | View an activity summary with route | Pace trends, distance goals, friends |
| Competitive athlete | Compare eligible marks fairly | Calculate an event-specific rank | Next threshold, leaderboards, duels |
| Hybrid athlete | Combine strength and endurance | See multiple sports in one calendar | Unified progress and diverse challenges |
| Content viewer | Discover useful or entertaining sports videos | Find a relevant video | Quality discovery and saved content |
| Creator/community organiser | Reach like-minded athletes | Share a useful routine or post | Authentic interaction, group participation |
| Private journal user | Keep a personal, non-public training history | Save a private reflection | Trust, fast recording, no social pressure |

### Market-inspired product decisions

Use X's following-feed pattern for a clean, chronological social timeline; Instagram's Stories convention for lightweight visual updates; TikTok's vertical short-form discovery and topic controls for Explore; Strava's activity summaries, sport context and route privacy; Hevy's previous-set context, editable routines, per-exercise rest timer and exercise history; Discord's community roles and channels; achievement collections and competitive-game tier identity for satisfying progression without matchmaking ratings. Do not reproduce any competitor's branding, interface verbatim or licensed content. These patterns solve different needs: staying connected, finding content, reducing logging friction, seeing progress and belonging to a group. Wearable compatibility and mobile training experiences are market-relevant priorities, not evidence that all users want the same features. Keep the product inclusive, efficient and controllable rather than optimising exclusively for session length.

### Core loops and useful return triggers

1. **Discovery → training:** useful video → related exercise → inspect routine → save editable template → schedule → record workout → see improvement.
2. **Social → belonging:** view followed athlete's story → reply privately → view their post → comment → join a mutually relevant community.
3. **Training → progress:** open scheduled session → complete sets → save and reflect → compare previous performance → adjust personal goal.
4. **Competition → purpose:** record eligible mark → view potential rank → submit voluntarily → review if required → official promotion → optionally share.
5. **Challenge → consistency:** join appropriate challenge → progress from real logged activity → finish → earn a relevant badge → choose next goal.
6. **Creator → value:** publish tutorial or routine → another athlete saves it → creator sees genuine feedback → improve content.

Provide opportunities for each loop to end naturally. Do not pressure users to keep scrolling or exercise through pain, skip recovery, publicly share, compete or spend money. Give controls for notifications, recommendations, autoplay and privacy.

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
| text-dim | #7D7D7D | Timestamps, tertiary (≥4.5:1 on surface) |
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

Desktop (1440 px reference): 216–232 px persistent left navigation; Home's centre feed approximately 600–680 px with a 280–320 px right rail when space permits, aligned near the top. Do not centre a 1200 px-wide post. On Journal/Rankeds the main area may use more width for data tables and charts. On Explore use a portrait media stage with supporting context or a scrollable discovery library; never force portrait video to fill a landscape desktop. On medium width collapse the right rail first; preserve access to its content via a sheet or secondary sections. On mobile (390 px target), use compact top app bars, safe-area bottom navigation, full-width media with small gutters, keyboard-aware inputs, and sheets instead of cramped desktop modals. No horizontal page overflow except purposeful story/routine carousels and explicitly scrollable data tables. Test 360, 390, 430, 768, 1024, 1280 and 1440 px. Keep tap targets about 44 px when practical. Respect safe area and browser zoom. Don't force fixed height on content with variable text.

### 2.5 Component states and motion

Build reusable: AppShell, TopBar, SideNav, BottomNav, Avatar, StoryPreview, StoryViewer, Post, MediaGallery, VideoPlayer, ActionBar, CommentThread, WorkoutSummary, RoutePreview, RankEmblem, AchievementBadge, ChallengeProgress, FilterSheet, SearchResult, ExerciseRow, SetRow, Timer, Chart, Toast, ConfirmDialog, EmptyState, Skeleton, OfflineBanner, ErrorState, NotificationRow, MessageBubble, PermissionPrompt. Each interactive component needs default/hover/focus/pressed/disabled/loading/success/error states as appropriate. For optimistic likes or saves, revert on simulated failure and explain. Use 120–240 ms transitions; reduced-motion mode disables nonessential animation. Story progress and rest timer must remain legible. Rank celebration may use a brief emblem reveal; never interrupt a set entry or require dismissing many popups. Use consistent feedback: toast for reversible action, inline validation for form issues, dialog for destructive or irreversible actions, full-screen state for an entire unavailable feature.

### 2.6 Media direction

Use distinct, realistic, appropriately licensed or synthetic illustrative sports media. Include female and male athletes, different ages of adults, physiques and training levels. Show gym lifts, calisthenics, climbing or outdoor activity in general content, runners, cycling and strongman scenes. Mix portraits, close-ups, candid action, equipment and route visuals. No repeated stock image across all cards. Use real playable demonstration clips if the environment supports them; if only stills are possible, label those as previews and do not display a nonfunctional play icon as though it plays. Provide poster, duration, mute, pause, replay, captions, error fallback and aspect ratio. Reserve the supplied logo for brand assets, not fake media. Create demo map previews with synthetic routes, not actual private locations.

## 3. Application structure, routes and navigation

Desktop nav: Home, Explore, Journal, Rankeds, Chat, Profile; footer Settings and account switcher if useful. Mobile bottom bar: Home, Explore, Journal (central, equally usable), Rankeds, Profile; Chat and Notifications in top bar with small unread indicators. Do not remove Chat from mobile; allow one tap from Home/Profile and maintain its own route. Active training remains visible via a compact resume strip above navigation, not a blocking modal. Use back navigation to preserve search terms, filters, scroll position and selected date. Deep links should restore a valid view or show a meaningful unavailable state.

| Route / state | Purpose | Important entry points |
|---|---|---|
| /home | Followed-athlete feed | Home nav, follow action |
| /story/:id | Fullscreen story viewer | Story row, profile |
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
| /profile/me/create | Publication/story composer | Own profile |
| /profile/me/achievements | Complete achievement collection | Profile tab |
| /profile/me/saved | Private saved content | Profile menu |
| /chat | Conversation list | Top bar/nav |
| /chat/:id | Conversation detail | List, notifications |
| /communities/:id | Community and channels | Chat, Explore |
| /notifications | Notification centre | Header bell |
| /settings | Settings and privacy | Own profile/nav |
| /onboarding | Optional demo onboarding | First visit, reset |

Route names are proposals; implement equivalent navigation in the supported environment. Maintain a single source of truth for active route and data. A modal must not trap the user after its underlying item is removed or permissions change.

## 4. HOME — the most important visual redesign

### 4.1 Objective and first viewport

Home is a social timeline, not a dashboard, coaching app, competition validation queue or an advertising page. The opening screen must immediately communicate a lively sporting community. It should look visually closer to X's compact timeline mixed with Instagram's visual media and story row, with its own DYTHOS aesthetic. The user specifically wants less text and more visual storytelling. The first screen must show actual sports imagery, avatars and stories before lengthy explanations. A good mobile first viewport includes compact header (around 52–60 px), a horizontal story strip (approximately 100–124 px), and the first publication with a large visual preview and at least its identity/caption/actions visible as space permits. A good desktop first viewport includes 5–7 story previews, a prominent post with actual media and a preview of the next post, plus a restrained contextual sidebar. No huge “Welcome back” header, slogan panel, empty abstract chart or oversized KPI cards. Use a small “Home” title or brand, no subtitle. Treat sample media/text distribution as a visual demo guideline: around 70% image/video/sport summary posts and 30% short text/conversation posts, not a rule limiting real users.

### 4.2 Reference layout (illustrative, not text to display)

```text
DESKTOP
┌──────────────┬───────────────────────────────────┬─────────────────────┐
│ DYTHOS       │ Home                        bell  │ Active challenges   │
│              │ [story] [story] [story] [story]   │ [compact progress]  │
│ Home         ├───────────────────────────────────┤                     │
│ Explore      │ avatar  Maya · @maya · 12m   ···  │ Friends' activity   │
│ Journal      │ First clean +35 kg pull-up.       │ [small event rows]  │
│ Rankeds      │ ┌───────────────────────────────┐ │                     │
│ Chat         │ │      large sports photo       │ │ Suggested athletes  │
│ Profile      │ └───────────────────────────────┘ │ [avatar + Follow]   │
│              │ reply    repost    like    save   │                     │
│ Settings     ├───────────────────────────────────┤                     │
│ avatar       │ next compact social publication   │                     │
└──────────────┴───────────────────────────────────┴─────────────────────┘
MOBILE
[DYTHOS mark / Home]                 [chat] [bell]
[story preview] [story preview] [story preview] →
-------------------------------------------------
[avatar] Name @handle · 12m                [···]
One short authentic caption.
[large visual media taking most of screen width]
[reply] [repost] [heart] [bookmark] [share]
-------------------------------------------------
[next post]
[Home] [Explore] [Journal] [Rankeds] [Profile]
```

### 4.3 Stories row

Render 5–8 followed-athlete stories horizontally on desktop and a partially visible next story on mobile. Suggested compact tiles: 72–90 px wide, 96–112 px tall, portrait image/clip poster, small avatar near a corner, subtle accent ring for unseen and muted outline for seen, short name underneath or over a high-contrast gradient. Avoid long captions or large rectangles. Allow keyboard navigation and horizontal swipe; arrow controls appear on desktop only when more items exist. Sort unread followed stories ahead of seen in the demo; within groups use latest updates. The user's own story, if present, can be opened from their profile; creation remains a Profile action, not an intrusive Home composer.

Story entity: id, author, type (photo/video/workout/record/achievement/challenge), media, optional caption/linked item, audience, createdAt, expiresAt. Expire at 24 hours; compute visibility at render time and when opening. Only eligible viewers can access it. Opening launches immersive portrait viewer: top avatar/name/time and a segmented progress bar for the athlete's eligible stories; close button; image dwell timer (suggested 5 seconds) and video duration; tap left/right or keyboard arrows for previous/next; hold/pause; mute toggle for video; swipe down/back closes; visible accessible buttons for every gesture. Pause while viewing a menu, entering a reply, or backgrounding. Resume from correct position. Mark seen once viewed, not when merely scrolled past. At end go to next eligible athlete or close. Use reply field that sends a DM if allowed, and a reaction shortcut. Tap author to open profile. Own story menu includes delete; other story menu includes mute/report. Expired, private, deleted or blocked content must be unavailable even from old links. Preserve Home's scroll on exit. Do not suggest screenshot privacy guarantees.

### 4.4 Timeline logic and content ordering

Home contains publications from accounts the current user follows and their authorised reposts, ordered newest first by publication/repost time. Do not inject a “For You” algorithmic feed, strangers' posts or validation requests here. The optional right-side suggested athlete module is not part of the central feed. A user's own published posts may appear in their own timeline as an explicitly documented demo convention; the main selection remains following-first. Include new-post indicator rather than unexpectedly moving content while user is reading. Paginate older posts and provide end-of-feed state: “You're caught up” with optional link to Explore. On unfollow/remove/block, remove ineligible posts and stories. A repost from a followed account must still respect original audience; private/followers-only original content cannot be broadened by repost. Handle deleted originals with a neutral unavailable notice. Relative timestamps should have an accessible exact date. For a new user following nobody, show a compact “Follow athletes to build your feed” CTA linking Explore suggestions; do not fill Home with unauthorised recommended posts.

### 4.5 Exact post anatomy and variants

All posts share identity row (32–40 px avatar, name in medium weight, @handle/time muted, optional discipline icon, ellipsis), short caption (normally 1–3 lines, expand if longer), content area, compact action row and optional contextual comments. Use separators, not a stack of padded boxed cards. A post should feel like a native timeline item. Use consistent comment, repost, heart, save and share icons, with unobtrusive counts for public interactions; saves are private. Tapping avatar/name opens profile; tapping media opens viewer; tapping comments opens post detail; tapping an exercise/hashtag opens relevant detail/search. A whole-card click must not hijack buttons or selection.

| Post type | Main visual and data | Required interaction |
|---|---|---|
| Photo | Large sports image, suggested 4:5 or 3:2, alt text; retain image content without awkward crops | Tap fullscreen, swipe gallery |
| Video | Poster, duration, play state, caption toggle and mute | Play/pause, seek, fullscreen, report |
| Text | Short authentic copy, no blank media box | Expand, reply, quote |
| Workout | Compact session title, duration, exercise count, volume only if comparable, PR count, 2–3 exercise previews | View shared workout summary |
| Run | Synthetic map preview, distance, duration, pace, elevation where available | View activity without revealing hidden route |
| Ride | Route preview, distance, time, speed, elevation where available | View activity |
| PR | Strong number + exercise, previous result if known, date, personal record label | View authorised performance detail |
| Rank promotion | Custom tier emblem, event and official mark, optional old/new rank | Open event/rank details |
| Achievement | Badge artwork, name and short condition when unlocked | Open achievement detail |
| Challenge | Progress/complete visual, objective and progress | Open challenge |
| Repost | Compact “X reposted” plus original post | Undo repost if owned |
| Quote | New caption and compact referenced post, original visibility enforced | Open original and thread |

Use varied demo examples: athlete completing +35 kg pull-up with training video; runner sharing a 5K in 24:38 with route; cyclist's morning ride; athlete sharing a short question about training; friend sharing an upper-body routine; Gold promotion; first 10K completion; a female strongman athlete's event clip. Keep metrics plausible and aligned with linked records. A personal record is not a verified rank. Never label a pending performance as a promotion. Include meaningful alt text and avoid artificially exaggerated popularity counters.

### 4.6 Media interactions

Photo carousel supports swipe, index/dots and full-screen navigation; preserve selected slide on returning. Display landscape photos without forced vertical crop. Video in Home is muted by default with a poster; autoplay only if enabled and visible, one player at a time; stop when leaving page or obscured by modal. Allow manual playback, sound toggle and captions. Do not force a short-form infinite feed on Home; the feed remains mixed-media. Respect reduced data/motion preferences. Loading failure displays retry with usable caption. Media has accessible controls. No fake play icons.

### 4.7 Social actions and comments

Like toggles current actor's reaction, increments/decrements count once, notifies author only on relevant new event, avoids self-notification. Repost menu offers Repost/Undo or Quote; quote opens a short composer, with original preview and audience constraints. Bookmark toggles private saved state and is reflected in Profile → Saved. Share menu offers copy link (if permitted), send to existing conversation, and platform share if available; inaccessible content cannot be shared with new viewers. Comment opens post detail and thread, supports text, reply, mentions, like, edit/delete own comment and report. Use reasonable input length limits, trim whitespace, prevent blank submission, preserve unsent draft and show failed-send/retry states. Mention links resolve only visible users. Block/mute/report in overflow menu; owned post also edit, pin (profile only), delete, change visibility. Confirm delete; do not orphan quote/repost visibility. Do not add a separate vote button to normal Home posts. In prototype, updates are local and must not imply actual delivery.

### 4.8 Right rail and responsive alternative

Active Challenges: maximum three compact rows with title, progress, deadline and a small progress bar; “See all” opens challenge hub. Friends' Activity: three to five one-line relevant events (PR, approved promotion, challenge completion) with avatar and time; click links to permitted item. Suggested Athletes: small avatar, name, sport and Follow action; tap opens profile; “See more” goes to Explore. Avoid displaying full leaderboards, lengthy articles or a redundant workout dashboard. On mobile, hide the desktop rail and offer a small contextual drawer/links without inserting large panels above the feed. Keep Stories and posts immediately visible. Show no empty rail boxes if data absent.

### 4.9 Home acceptance checks

- At 390 px the first viewport is dominated by stories and real media, not paragraphs or large stats cards.
- Following a public athlete immediately makes their eligible posts/stories appear; unfollow removes them.
- Likes, reposts, saves, comments, story seen state and profile navigation persist through navigation.
- Private post and expired story cannot be accessed through a direct link after visibility changes.
- No exercise voting, competitive validation queue, routine discovery, workout-entry form or unknown-creator feed appears in Home.
- A 30-post feed scrolls smoothly; playback is not duplicated; returning from detail restores position.

## 5. EXPLORE — immersive sport discovery, not another Home

### 5.1 Entry and information architecture

Explore answers “What can I discover, learn, watch or join?” Start with a compact search bar, sport-interest chips (All, Strength, Streetlifting, Powerlifting, Strongman, Running, Cycling, other general sports) and a prominent Discover video experience. Design two complementary modes rather than forcing everything into one scroll: the default Discover feed opens a vertical scroll-snap sequence of videos directly, with an accessible Browse/sections control; Browse presents Trending, Community Favorites, Workouts, Athletes to Follow, Open Challenges, Community Posts and a clearly separated Validation entry. On desktop keep the video stage visible with side discovery context or a tabbed adjacent panel. On mobile, the video viewer fills most usable height, with top controls and bottom navigation safe area; Browse lets users leave video consumption easily. Do not require clicking a small thumbnail for every next video. Preserve scroll position when opening creator/routine and returning.

### 5.2 Video feed — exact composition

One portrait 9:16 video per snap position. Use a dark canvas, media centered/cropped only as needed, readable lower caption gradient, small author avatar/handle, follow button, brief caption expandable, sport/exercise tags, optional linked exercise or routine CTA, right-side action rail or compact bottom controls depending on viewport. Show Like, Comment, Vote, Save, Share, More; define Like as a general reaction and Vote as one endorsement of useful/interesting Explore content. A vote here is not an official competitive judgement. On a tutorial, show “Save routine” only if an actual template is linked. Show small duration/progress; allow play/pause, seek, captions, mute, report and full-screen. Keep actions reachable with thumb and keyboard. Only play current item; pause outgoing video, avoid simultaneous audio. Do not auto-play sound on first visit. Use poster/preload strategy for adjacent clips, stop when backgrounded, and provide data-saving mode. If no video asset works, show clearly labelled preview and honest fallback; include at least a few functioning demo clips if available.

Create Recommended, Top Voted, Recent tabs/sort options. Recommended demo ranking should use selected favourite sports and explicit interest settings plus a simple mix of recent/high-quality content, with variety and creator diversity; avoid claiming real AI recommendations. Top Voted sorts eligible content by actual distinct votes, with a deterministic tie policy for display. Recent sorts by createdAt. Filters for sport, exercise, video type (tutorial, training, record, motivation, humour, athlete story, other) and duration; show count or clear filters. A user can select “Not interested”, mute creator, manage topics, reset recommendations and see a simple reason for a recommendation. Suppress reported/blocked/private/deleted content. Do not recommend unsafe attempts merely because they get votes. Include a caught-up or optional viewing reminder and autoplay setting. The objective is repeat usefulness, not compulsive viewing.

### 5.3 Discovery library and exact cards

**Trending:** horizontally arranged tags with optional small sport icon and concise count or trend indication; show only meaningful, recent public activity. Tap opens topic with Videos, Posts, Athletes, Routines where relevant. Include sample tags #RoadToDiamond, #Streetlifting, #5KChallenge, #HybridAthlete, #Strongman, #PersonalBest. Do not fabricate live trend claims; demo labels reflect seed data.

**Community Favorites:** media thumbnails in 2–3-column desktop grid or compact horizontal mobile strip, duration and author, votes and saves only where appropriate. Filter by exercise, discipline, content type, votes, saves, newest; show sort and clear all. Tap opens media detail and related routine/exercise. A popular tutorial is not certified coaching. Include creator reporting and safe training context.

**Workouts:** visually strong routine cards with cover, routine name, creator, sport, experience level, days/week or session duration, number of exercises, rating/saves. Detail screen: cover, author, description kept short, weekly outline if applicable, exercise sequence with targets/rest, prerequisites/equipment, optional notes, rating and Save to Journal. Saving creates a personal editable template with attribution, not merely a bookmark; if already saved show Open in Journal or Duplicate deliberately. Changes to source routine do not overwrite user's personal copy. Use explicit rating action separate from competition votes. Display an appropriate empty state when no results.

**Athletes to Follow:** avatar or cover, name, handle, favourite sports, relevant public rank/record if opted in, Follow/Requested/Following button. Include beginners and advanced athletes, not only top ranks. Follow request for private accounts; no content access before approval. Show why suggested (shared sport, community, selected interests), not undisclosed sensitive profiling. Tapping name opens profile.

**Open Challenges:** challenge image, title, objective, dates, participants, eligibility, small progress for joined users, Join/View. Examples: 12 workouts this month, 50 km running this month, 100 km cycling this month, four consistent weeks. Keep official rank submission separate. Open challenge detail before confirming if rules/visibility unclear.

**Community Posts:** discoverable public posts and discussions using a compact variant of the Home Post component. Include useful questions, learning, experiences, personal progress and public routine shares. No private posts. Sort recent/top and filter sport/tag. Keep unfamiliar creators in Explore rather than inserting into Home.

### 5.4 Unified search

Search by athletes/handles, video caption, exercises, routines, posts, challenge names, communities and hashtags. Show recent searches (clear individually/all), suggested topics, typeahead with debounce if needed, keyboard focus, search results count, segmented category results and relevant filters. Searching “pull-up” should return exercise, videos, routines and athlete content; “#RoadToDiamond” returns tagged public items; “Maya” returns visible athletes. For no result show clear message, alternative search or reset filters. Do not surface private data or blocked users in search. Retain query while opening/backing out. Provide filters as sheet on mobile; badges/count only for active filters. Separate global search from the exercise picker in active workout to avoid accidentally leaving the session.

### 5.5 Competitive community validation — separate from entertainment

Provide a dedicated Explore → Validation queue accessible via a compact labelled entry, not mixed into default video voting. Intro microcopy: “Review a performance against the event rules.” Filter event, division, queue status and eligible reviews. Queue cards show athlete (subject to visibility), event, submitted result, category, submission date, video poster, current review state. Review detail: video controls with replay/seek, exact event protocol/rule version, declared bodyweight category/date, evidence requirements, contextual information and actions Approve / Reject / Unable to assess / Report. Require a reason on rejection or report. No public popularity counter deciding validity. Prevent duplicate/self/conflicted votes. A single demo vote should update vote state, not be represented as community approval unless a separate labelled simulated moderation outcome is used. Reviewer eligibility, number of reviews, acceptance thresholds, disputes and appeals are open product rules. Demonstrate the state machine with an explicit demo reviewer/moderator switch; don't invent a final official quorum. A mark requiring video must not become official before approval. Keep evidence access restricted and respect deletion/reporting rules. If event protocols are not ready, show “Rules pending” and allow private practice only, or an explicitly simulated review flow.

### 5.6 Explore acceptance checks

- Direct vertical video navigation works; returning restores clip position; only one video plays.
- Switching sorts/filters changes actual displayed data; vote and like remain distinct.
- Saving a tutorial bookmarks it; saving its routine creates a usable Journal template.
- Following a creator changes Home's authorised feed; private follow remains pending.
- Validation queue is reachable, separated from entertainment and Home; self/duplicate review prevented.
- Search result privacy is enforced by shared access rules; no-result/error states are usable.

## 6. JOURNAL — training utility and personal progression

### 6.1 Overall layout and daily navigation

Three persistent tabs: Log, Saved, Progress. Journal is not a social feed; make training actions fast, high contrast and easy to reach. At top show date or tab title, optional “Start Workout” primary action, and a resume strip when active. Do not fill the training screen with creator promotions. On desktop use a calendar/history column and selected-day detail; on mobile show calendar compactly with selected day and workout cards below. Allow collapsing month calendar to week if useful. A selected date displays both planned and completed activities with distinct status, not duplicate counts. Use visible legend: Completed (dot/check), Planned (outline), Rest (neutral), Today (accent ring), multiple activities (count). Rest day is intentional, not failed. Navigate months, “Today”, select a past/future date; preserve local timezone. Future date offers plan, not actual completed workout entry without explicit date correction.

### 6.2 Log home and history

For selected day show scheduled routine(s), completed sessions and private reflection snippets only to owner. Each card: sport icon, name, time, duration, 1–2 relevant metrics and small status, not every set. Tap opens detail. Actions: Start scheduled routine, Start empty workout, Repeat past workout, Log completed session manually, Start running/cycling activity, Add reflection, Set rest day. “Start Workout” opens choice sheet (Empty, Routine, Repeat, Scheduled) with search/recent options; if session already active show Resume / Cancel current after confirmation, never silently overwrite. A past manually entered activity has date/time and source label; may be eligible for lower strength ranks under rules but manual cardio cannot claim GPS verification. Edit/delete completed sessions with confirmation and downstream recalculation. History list filters sport/date/type; empty date says “No workout recorded” and offers appropriate action.

### 6.3 Activity and exercise data model

Represent a workout as id, ownerId, sport, title, templateId/source, local date, startedAt, endedAt, duration, status (draft/active/completed/discarded), exercises ordered, sets, reflection, satisfaction, privacy, source (live/manual/imported/demo), records and linked shared summary. Exercise definition: stable id, display name, movement category, primary/secondary muscles, equipment, measurement mode, sport(s), optional competitive event mapping. Set: id, exerciseId, index, type, planned target, previous value, completed flag, externalLoadKg, optional bodyweightKg, assistanceKg, repetitions, RPE, durationSeconds, distanceMetres, note, completedAt. Never use one numeric “weight” field for every sport. Supported types: loaded strength, bodyweight, weighted bodyweight, assisted, timed hold, repetitions only, distance/time, load carry. Warm-up, working, optional drop set; competition eligibility is a separate rule. Custom exercise name and unit allowed; don't automatically map custom exercise to official event by text similarity. Use canonical kg, metres, seconds internally; convert display units without changing rank maths. Store null for missing, not zero. Do not combine incompatible metrics.

### 6.4 Active strength workout screen

Start creates draft with timestamp, copies template targets if any, retrieves most recent comparable completed set history. Top sticky compact bar: session name editable, elapsed timer, progress `completed sets / total planned sets`, Finish. Each exercise header: name, small exercise icon or thumbnail, history/info action, rest timer setting, notes menu, reorder handle. The set table should be the main interaction:

```text
Weighted Pull-up                      history  ···
SET       PREVIOUS       KG       REPS      RPE      ✓
W         BW × 5          0          5        —       ✓
1         +30 × 5        32.5        5        8       ✓
2         +30 × 5        32.5        5        8       □
3         +30 × 5        32.5        5        9       □
+ Add Set                          Rest 02:00
```

For weighted calisthenics label `+kg` explicitly; pure bodyweight uses BW; assisted uses `Assistance kg`; timed exercise uses duration instead of irrelevant weight/reps. Keep editable numeric cells touch-friendly, support numeric keyboard, decimals for load and RPE, clear vs zero distinction. Validate finite load, positive reps for completed rep-based sets, positive duration/distance for timed events, valid RPE range (suggested 1–10, optional). Reject negative external load; assisted load is distinct. Provide quick increment buttons for mobile (e.g. +/−2.5 kg or user preference) but don't auto-increase planned loads after workout. Preserve entered values if app navigates away or refreshes. Previous column read-only, populated only if a relevant past set exists; dash when unavailable. Tap previous to copy with explicit action, not mark complete. Mark completed only when required inputs valid; allow undo. Completing a set may start configured rest timer, update progress and save draft. Deleting set updates planned/completed counts; warn if deleting completed data. Add set copies previous planned values where appropriate but remains incomplete. Support add exercise (picker), replace (confirm when completed sets exist), reorder (drag or accessible move up/down), remove (confirm), supersets optional as grouped UI with clear rest semantics, per-exercise notes. Keep Finish reachable but avoid accidental tap; show confirmation if uncompleted planned sets.

### 6.5 Timers and active session persistence

Workout duration uses timestamps, not only incrementing counters; resume correct elapsed time after navigation. Pause/resume if supported and define whether duration excludes paused interval (suggested active time; store elapsed separately). Rest timer per exercise uses expiry timestamp, optional automatic start on completed set, display remaining time, +15/−15 seconds, pause/resume, skip, sound/vibration if available. Only one active rest timer; starting another requires sensible replacement. Background notifications are a future integration if unsupported. Persist active workout after each edit, not only on Finish. Show resume bar in other tabs with session title and duration. If reloading with active workout, resume without duplicating sets. On discard show clear loss warning. Avoid making a public post from active draft.

### 6.6 Exercise picker and library

Search exercise name/synonyms, tabs All/Recent/Favorites/Custom, filter by sport, muscle, equipment, measurement type. Results show icon/thumbnail, name, muscle group/equipment and selected state. Allow multi-select for template creation and Add to Workout. Exercise details show concise description, safe technique media, muscles, equipment, measurement type, prior records, history and related public tutorials. Do not promise medical advice or prescribe unsafe maximal attempts. Create custom exercise: required name, sport, measurement type, optional muscle/equipment, confirm duplicate name. Allow edit custom exercises without rewriting historical measurement semantics. Favorite exercises accessible in future picker. Include competitive events in library but also common noncompetitive exercises (OHP, curls, RDL, rows, push-up, plank, dead hang, running/cycling) and additional sport categories for general journal use; official competitions remain only Appendix A events.

### 6.7 Completion flow and satisfaction

Finish action opens review (not immediately publishing). Show session title/date, duration, completed exercises/sets, total applicable volume, new personal records, comparison to previous equivalent session, achievement candidates. If no completed sets, offer discard or explicitly save a valid non-set activity/reflection; do not award workout achievement for blank draft. If incomplete sets, ask “Save completed sets only?” with return-to-workout option. Ask satisfaction as 5 selectable icons/labels: Very Poor, Poor, Normal, Good, Excellent; optional skip and optional private note (“How did today's training feel?”). Store rating 1–5 or null and note with owner-only access. Save creates completed session once (idempotent), triggers derived stats/goal/challenge/achievement evaluation and shows confirmation. Then optional actions: View workout, Share summary, Save as routine, Submit eligible mark to Rankeds. Do not force competition, sharing or satisfaction to save. Keep personal notes out of share preview by default. Unlock notifications grouped after completion; user may dismiss. If Save fails, preserve draft and retry. Double-click Finish must not duplicate records or reward counters.

### 6.8 Completed workout detail — three required charts

Owner view: session header with date, title, sport, duration, sets, comparable volume and PRs; concise exercise breakdown table with completed values/RPE; satisfaction and private reflection; share/edit/delete menu. Show planned vs completed distinction if useful. Shared view: only authorised summary and explicitly selected data, no reflection or raw GPS by default. Include exactly these three primary session-level charts in a clean layout, not duplicate long-term dashboard:

1. **Volume by exercise.** Bar chart of completed sets' `externalLoadKg × reps` for eligible loaded strength exercises; sum per exercise, label kg·reps or explicitly “external-load volume (kg)” by product convention. For weighted bodyweight, use external-load volume or clearly separate total-system-load convention; choose one per chart and label it. Pure bodyweight may show reps separately, not misleading zero-equivalent bars alongside loaded exercises. Timed/distance exercises get their own metric or “not applicable”. Tooltip shows exercise and totals. No volume if no applicable completed sets.
2. **Comparison with previous equivalent session.** Find latest earlier completed session from same template when available; otherwise compare individual matching exercise IDs and clearly label comparison basis. Grouped bars or compact per-exercise delta table, chosen consistent metric (e.g. volume), optional selector for best load or estimated 1RM. Display previous date. Show only matching exercises, with “new exercise” or no comparison state for others. If previous metric is zero/null, show absolute change or N/A, not division by zero.
3. **Performance relative to personal best.** For strength, default proposed method: actual 1RM if performed, otherwise Epley estimated 1RM `load × (1 + reps/30)` for valid 2–10 rep sets with appropriate loading convention, actual load for one rep. Use highest comparable estimate in session, compare to best comparable historical value (including the current session after save, so new PR is 100%); show e.g. Bench Press 96%, Weighted Pull-up 100%, Squat 92%. For weighted bodyweight use clearly defined comparable added-load or total-system convention; if bodyweight changes and comparability is uncertain show N/A. Estimated records are never competition marks. For timed endurance compare best time/current time at same distance, or pace on defined comparable course; do not compare different distances. For duration holds, higher is better; for timed completion, lower better. Clearly label estimate and metric, show actual values in tooltip. Missing historical data → “First recorded performance” instead of false 0%. Exclude incomplete/unqualified sets and do not invent performance estimates for carry protocols.

Charts should be interactive with accessible textual summaries, proper units, legends, tooltips and sensible axis. Empty/missing data should not generate meaningless decorative lines. Use restrained accent colours; highlight PR only when true.

### 6.9 Saved — routine library and weekly planner

Saved has two subviews: Routines and Weekly Plan. Routines shows folders or sport grouping, search, recent/most used filter, personal and imported templates. Card contains title, sport, exercise count, estimated duration, last used date if known, creator attribution if imported; Start, Edit, overflow Duplicate/Delete/Move/Share. Templates store ordered exercises, target sets/reps/load range or time/distance, notes, rest timer, optional schedule. Create/edit flow: name, sport, optional folder, Add Exercises, set targets, notes, rest, reorder, Save. Template is not a completed workout. Edit template does not mutate completed sessions or active copy. Deleting template offers removing future scheduled entries or keeping snapshots, never deletes historical workouts. Import from Explore clones into user's library. Duplicate creates unique id and name. Save completed workout as template copies exercises/targets without private notes unless explicit.

Weekly Plan: seven-day compact grid/list starting Monday by default, show assigned routine(s) or rest day. Tap day → Add routine / Remove / Mark Rest / Edit planned occurrence. Allow recurring weekly assignments and specific-date exceptions. Store recurrence definition plus exceptions; editing one occurrence prompts “Only this date” vs “This and future occurrences” (or simple series edit). Calendar shows future planned activities for recurrence without creating infinite records. Completing planned workout links occurrence; avoid double count. Drag/reorder optional with accessible alternatives. Support more than one activity on day. Missed plan is not a punitive red failure; allow reschedule or mark skipped. Provide weekly goal setting independent of rigid daily streak. Show a short “Next workout” card within Journal, not a Home dashboard takeover.

### 6.10 Progress — long-term analytics, not Profile duplication

Top filters: period (30 Days, 3 Months, 1 Year, optionally All Time and Custom), sport and exercise. Display relevant metrics for selected context: workouts completed, weekly consistency, duration, applicable strength volume, personal records, running/cycling distance and pace/speed, goal progress. Include compact sparklines and one prominent trend chart with selector rather than six giant cards. For strength exercise detail show best actual lift, best estimated 1RM separately, trend over time, rep/load history, recent sessions, personal goal and next competitive threshold if applicable and opted in. For running show distance/time/pace at selected distance, total distance by period and best eligible time; cycling speed/distance and route context. Do not blend kg, km and time into a single score. Satisfaction trend is private, optional; missing ratings excluded, not zero. Use actual timestamps and filter only completed sessions in range. Comparison to preceding equivalent period: current vs previous, absolute and percentage where valid; if previous zero use “First recorded” or dash. Use downsampling for long chart ranges if needed, not fake data interpolation. User can tap point to open underlying workout. Show new-user empty state with Start Workout and Browse Routines.

### 6.11 Goals

Goal card includes goal type, target, current, unit, optional target date, direction (at least / at most), progress and linked exercise/sport. Create form: type (consistency, best load, reps, distance total, time at distance, duration or custom), target, unit, start date, optional due date, privacy. Validate positive targets and meaningful comparison direction. For increasing target use current/target capped at 100%; for lower time, show remaining seconds or baseline-relative progress with explicit calculation; do not use misleading ratios. Manual goal completion only for custom goals, recorded as manual. Pause/archive/edit/delete. For a competitive threshold goal, use selected category and current official result, clearly distinguish potential/official. Recalculate when underlying workout is edited/deleted; completed milestones may remain historical with reason/status if appropriate.

### 6.12 Cardio tracking

Start Activity choice Running/Cycling/Other. Activity screen: location permission prompt only when tracking requested; status “Acquiring GPS” / “Ready” / “Poor signal” / “Tracking” / “Paused”; elapsed time, moving time if available, distance, current and average pace/speed, route map, elevation if available, start/pause/resume/finish. Distinguish elapsed vs moving time. Handle permission denied, GPS loss, background limitations, impossible jumps, retry. Offer manual recording as private journal alternative with source “Manual — not GPS verified”. Demo uses a labelled synthetic route and simulated GPS quality; do not request location or claim actual tracking if unavailable. Summary shows distance, elapsed time, pace/speed computed from valid fields, elevation and splits when known; no fake heart rate/calories. User can crop/hide route for sharing; raw GPS evidence remains restricted. For future device integrations show disconnected/connected/error states and consent scope; Apple Health, Health Connect, Garmin, Strava or GPX are proposals, not live unless actually integrated. Deduplicate imported activities by source/external ID. Preserve provenance for competitive eligibility. Users can delete or disconnect without silently deleting unrelated manual logs.

### 6.13 Journal calculation and acceptance checks

- Four valid completed sets out of six produce 4/6 progress; undo updates count; incomplete sets do not affect saved volume.
- Loaded sets 80 kg × 5 and 85 kg × 3 produce 655 kg·reps; label external-load convention. A 60-second hold is not added to kg volume.
- A saved routine imported from Explore is editable, schedulable and startable; completed history is immutable to template changes.
- Monday recurrence appears on calendar; editing one Monday does not change all future Mondays.
- Finish/save creates one workout, updates statistics, optional satisfaction/reflection and achievements; cancel returns to draft.
- Editing/deleting workout recalculates personal stats and challenge progress; linked competitive evidence is flagged for review rather than silently altered.
- Private reflection never appears in share preview, Home, Profile, search or Chat without explicit intentional sharing.
- Period/exercise filter changes actual chart data. No false PR or estimated result presented as competition 1RM.

## 7. RANKEDS — a credible sporting competition product

### 7.1 Purpose and competitive boundaries

Rankeds is an optional sporting arena. It is not a social popularity score, loyalty programme, points-per-workout system, ELO or matchmaking rating. Each exercise/distance has its own meaningful rank, based on the best eligible result within the applicable division and weight category (strength only). A rank tier is a fixed performance threshold; leaderboard position is relative to other eligible results. These are separate. A person can be Gold in two events and Diamond in another, but there is no invented overall rank or average of tier numbers. The journal stores all valid personal activity regardless of competitive eligibility. Submitting a mark is an explicit opt-in and must never be triggered by merely saving a workout. Ordinary personal records can remain private.

The prototype has six tiers in ascending prestige: Initiate, Bronze, Silver, Gold, Diamond, Titan. Initiate is below Bronze for an otherwise eligible mark; a user with no submitted/eligible result is “Unranked”, not Initiate. There are five threshold rows per event/division/category, because Initiate has no separate numeric threshold. Do not invent tier subdivisions, MMR, seasons, decay, multipliers, XP, battle passes or ranked matchmaking. Time-period filters may display historical leaderboards but do not reset lifetime official ranks unless a future rule is approved. No paid advantage. All sporting data in Appendix A are provisional reference standards, not federation-certified norms.

### 7.2 Rank artwork and hierarchy

Design six original vector emblems using the temple/path geometry as a subtle influence. Initiate: simple stone shield/one central line; Bronze: bronze geometry with a small central accent; Silver: layered silver chevron; Gold: gold symmetrical crest; Diamond: faceted icy-blue core with refined outline; Titan: distinctive monumental crest, restrained obsidian/gold or platinum/purple. These are design proposals, not rigid icon specifications. Each tier must be recognisable at 20, 32, 64 and 120 px. Provide silhouette differences, text labels and contrast; do not rely solely on colour. No generic emoji medal as the main badge. Use larger emblem in event/profile/rank-up detail, small emblem alongside athlete row. Distinguish pending mark from approved official rank with explicit status and neutral warning colour, never just a glow.

### 7.3 Main Rankeds screen

Header: “Rankeds”, optional compact “How rankings work” link, no motivational essay. Above fold: a clear top-three ranks panel (main emblem larger, two supporting event emblems), current best official mark(s), one next attainable threshold for selected event, and small Pending validation / Active duels link. For a non-participant show “Compete when you're ready” with Explore disciplines and a voluntary participation CTA; user can still view public boards without entering competition. Main content: five discipline tiles, each with distinctive sports photography/graphic, title, number of events, user's eligible event rank if applicable and chevron. On mobile 1–2 columns depending width, avoid huge marketing hero. On desktop arrange useful overview and leaderboard preview, not full duplicate lists. Tabs or compact sections: Disciplines, Leaderboards, Duels, My Marks. My Marks lists submitted events, source workout, date, current status, official/potential rank, evidence/appeal action. Use filters status/sport/date. Provide shortcut to rules/standards reference in each event page.

### 7.4 Exact competition event definitions

Use stable event identifiers and the English display labels in Appendix A. Scope is five disciplines and 21 events; the general Journal can support more sports without adding unofficial ranking events.

| Discipline | Event | Score | Better direction | Competition dimensions |
|---|---|---|---|---|
| Streetlifting | Weighted Pull-up, Weighted Dip, Weighted Muscle-up | Actual valid 1RM external load in kg | Higher | Division + bodyweight category |
| Powerlifting | Bench Press, Squat, Deadlift | Actual valid 1RM lifted kg | Higher | Division + bodyweight category |
| Strongman | Log Lift, Axle Press | Actual valid 1RM lifted kg | Higher | Division + bodyweight category |
| Strongman | Farmer Carry, Super Yoke | Total transported load kg over 20 m | Higher among valid completions | Division + bodyweight category |
| Strongman | Atlas Stones | One valid stone load kg to standard height | Higher | Division + bodyweight category |
| Running | 5 km, 10 km, Half Marathon, Marathon | Valid elapsed time in seconds | Lower | Division + distance |
| Cycling | 10, 20, 40, 60, 80, 100 km time trials | Valid elapsed time in seconds | Lower | Division + distance |

Strength categories are exact upper-bound groups from the workbook. Use lower bound exclusive and upper bound inclusive. For the last open category, the workbook uses 999 as a spreadsheet sentinel; convert it to no upper bound, not a genuine maximum. For example, Male Streetlifting at exactly 82.5 kg is in >75–82.5 kg, while 82.5001 kg enters >82.5–90 kg; do not round before selecting category. Division labels Male/Female refer to the current competition proposal; do not equate this field with gender identity or public profile data. Eligibility/inclusion policy, age rules and official weighing conditions require future sporting review. Bodyweight is tied to the mark at its date, not the athlete's latest profile weight. Allow users to record their weight privately and show only category where required and consented to. Do not demand competitive data during generic onboarding.

### 7.5 Event page — concrete layout

At top breadcrumb `Rankeds / Streetlifting / Weighted Pull-up`, small discipline visual, event title and rule/version link. Use compact tabs Overview, Leaderboard, Standards, My History. Show current division/category selector and source of weight (user's declared competition data if opted in; otherwise browsing filter). Primary overview: current official rank emblem, official best result (e.g. +55 kg), next threshold (+57.5 kg) and remaining improvement (+2.5 kg). Add horizontal tier rail with six emblems, locked/past/current/pending status and threshold values for selected category. In mobile view rail scrolls horizontally or becomes compact vertical list. Do not present threshold progress as a percentile. Use `current best / next threshold` only where meaningful; for lower-is-better time use an interval-relative progress or seconds remaining, with clear definition. At Titan show “Highest tier reached” and no fictitious next tier. For no mark show standards and “Record an eligible activity” linking Journal, rather than a false zero score.

Standards tab: editable-by-configuration table with tier, required minimum kg or maximum elapsed time, division/category labels, validation requirement and provisional data notice. Show selected category first, allow all categories via filter; no huge 765-row table on a mobile screen. Include a Rank Calculator drawer that allows exploring a hypothetical mark independently of submitting it. Inputs: event, division, bodyweight kg (strength), actual load or time H:MM:SS; compute live after valid input. Result: category, potential tier, next threshold, improvement required, verification requirement. Output must explicitly be hypothetical, not official. Data source version visible in footer. My History tab shows submitted marks, timestamps, status, source, applicable category, official result changes; distinguish personal and competition records. Leaderboard tab reuses canonical leaderboard component.

### 7.6 Calculation specification and data integrity

Import Appendix A strength groups into one record per event/division/category/tier. There must be 133 strength groups × 5 tiers = 665 records; 20 cardio groups × 5 tiers = 100 records; total 765. Validate unique keys, completeness, increasing kg thresholds and decreasing maximum-time thresholds, finite positive bodyweight bounds, explicit open class. Time values stored as integer seconds. Use stable IDs and version the threshold table. Do not rely on spreadsheet formula caches if importing the workbook; use the underlying DATOS_FUERZA and DATOS_CARDIO tables. The appendix is an exact normalized representation, not an interpolation.

Algorithm for potential strength tier: validate event, division, declared bodyweight and eligible actual load; choose first upper-bound category satisfying bodyweight; start Initiate; iterate Bronze→Titan, highest tier for which mark ≥ minimum threshold wins. Algorithm for potential cardio tier: validate event/distance/division and positive elapsed seconds; start Initiate; highest tier for which seconds ≤ maximum threshold wins. Equality qualifies. Threshold equality and category boundaries must be tested. For invalid input show inline message, no tier. For a hypothetical result, eligibility is not established by tier calculation alone. Estimated 1RM, incomplete set, wrong movement, unqualified carry, manual cardio or invalid GPS cannot automatically become official.

Strength examples for demo/tests using actual reference data:
- Male, 84 kg, Weighted Pull-up: >82.5–90 kg. Bronze 12.5; Silver 22.5; Gold 40; Diamond 57.5; Titan 85 kg. At 55 kg potential Gold, 2.5 kg from Diamond; at 57.5 kg potential Diamond, 27.5 kg from Titan. The mark is pending validation until video/community approval. A prior eligible Gold mark remains official in the meantime.
- Same category, 12.49 kg → Initiate; 12.5 kg → Bronze. A no-mark athlete remains Unranked. 85 kg → potential Titan, not automatically approved.
- For Male 5 km, use Appendix A's times; 35:00 exactly meets Bronze threshold; 35:01 is below Bronze performance. No bodyweight filter.

Official result algorithm: select eligible marks by event, division, category and status; highest load for strength, lowest valid elapsed time for cardio. For each athlete/group, retain best eligible mark; do not add multiple rows for one athlete. Do not mix weight groups or sexes in official positions. Rank displayed is computed from official eligible mark under relevant threshold version. If a previously accepted mark is invalidated, remove it from official selection, recompute next best and notify with reason. A threshold version change should not silently rewrite history; retain previous version and require future policy for migrations. For prototype use one version. A self-reported lower-tier mark can be eligible without mandatory video but must be labelled “Self-reported”, not “Video verified”. A verified-only filter must exclude self-reported marks. A pending Diamond/Titan mark cannot be counted at a downgraded official tier unless a separately approved rule explicitly allows; retain previous accepted mark instead. If none, remain Unranked pending review.

### 7.7 Voluntary competitive submission flow

Start from completed Journal activity's eligible set/event or My Marks → Select Journal Result. Do not let users fabricate official marks in a leaderboard form independent of logged activity. Step 1: choose eligible recorded mark, show source date, event, actual result (not estimate), and source link. Step 2: confirm competition division/bodyweight at time of performance for strength; for cardio show distance/time/provenance and GPS eligibility. Step 3: preview potential tier, category, next threshold, exact rules and visibility implications; explicit opt-in/consent. Step 4: attach video if strength potential Diamond/Titan; show supported formats, duration/size constraints as environment permits, preview, replace/remove, upload progress/failure/retry, and evidence privacy. If evidence required but absent, save draft as Pending video; don't submit official result. For below Diamond, video optional if feature supports it, label verification status. Cardio: no mandatory video or ordinary community vote; show simulated GPS check if no live service. Step 5: Review and Submit, prevent duplicate submission from same source mark, show status receipt and link to My Marks. Cancel preserves private Journal data. Withdrawing submission removes competition participation subject to retention/moderation policies; never deletes training log automatically.

### 7.8 Validation state machine

Strength states: Draft → Pending video (if required) → Submitted → Under review → Approved / Rejected / Disputed; appeal may move eligible rejected/disputed mark to Appeal pending → Resolved. Below-Diamond eligible marks may become Accepted self-reported without mandatory video; use distinct status. Video approval is a separate verified state. Cardio states: Draft → GPS check → Accepted GPS-checked / Flagged / Rejected; flagged may enter specialised review. Manual cardio not eligible for official submission. Each transition records actor, timestamp, reason and rule version. Owner sees status timeline, evidence preview, issue message and next action (attach, resubmit, appeal, withdraw); reviewer sees only permitted data. Reviewers cannot review own mark, repeat vote or alter source activity. Use structured reason categories such as incomplete range of motion, unsuitable angle, invalid event standard, inconsistent load evidence, insufficient evidence; final rules depend on sport experts. An “Unable to assess” choice is not a negative judgement. Report abusive/fraudulent content separately. Keep reviewer requirements and quorum configurable and explicitly unresolved. Demonstrate approval through labelled mock admin control, not a single entertainment vote. Never imply that local prototype enforces actual anti-fraud or identity verification.

For cardio, show provenance and validation check summary: route recorded? distance meets target? elapsed time present? GPS quality? pauses/continuity? anomalies? duplicate? device/activity type? These checks are proposed eligibility signals; GPS is not a guarantee of course fairness or absence of cheating. Treat exact distance extraction (segment vs entire activity), tolerance, elapsed-time policy, route/elevation limits, drafting/equipment/e-bike rules and verified-device requirements as open rules. For demo use synthetic exact-distance activities with labelled simulated validation. Don't invent automatic PR extraction from a route without reliable interval data. For Farmer Carry/Super Yoke show “protocol pending: 20 m, total load, time cap and equipment definition”; Atlas Stones “standard loading height pending”. Demonstrate draft/private marks or clearly provisional demo competition, not validated real-world standards.

### 7.9 Leaderboard — detailed UI and ranking interaction

Three scope controls: Friends, Global, Territorial. Global is public eligible records; Friends is current user and agreed friend/follow relation (define demo as mutual following or followed accounts and label it); Territorial uses voluntarily provided broad region/country/city, never precise GPS. Filter sport, event, division, weight category for strength, distance for cardio, verified-only, period (e.g. lifetime/this month), optional territory. Change discipline resets incompatible event/category/distance; preserve valid filters. Show active context in one compact line above list. Desktop table columns: Position, Athlete, Rank, Best mark/time, Validation, Date, optional change. Mobile list: position, avatar/name, emblem, result, small status; additional details on tap. Sticky current-athlete row or “Your position” below fold if not in top list. Clicking row opens permitted profile/mark. For tied scores, show shared rank (e.g. 1,1,3) as reversible demo policy; don't present date tie-break as final sporting rule. Show total participants and clear empty state if no eligible marks. Filter verified-only must affect ranking universe and display status. No invented rank shifts without history. Include pagination and loading. Leaderboards may be opened from Profile but must use identical filters/data and calculation; never display app-time points. Cross-category comparison is a separate future/prototype screen with explanation, not official global strength position. Do not invent an allometric or simple ratio formula; include configurable method placeholder awaiting validation.

### 7.10 Duels — a social competitive flow

Duel hub tabs Active, Invitations, Completed. Challenge button accessible from Rankeds and another athlete profile when permissions allow. Form: opponent (search followed eligible athletes or select profile), competition type (single event or multi-event/discipline), event(s), division/category compatibility, start/end date, rules and eligibility, optional message, accept invitation. If incompatible categories and no approved normalisation, don't claim a fair official comparison; use same-category contest or explicit friendly non-official comparison. Multi-event scoring is pending; prototype can show per-event results without arbitrary overall winner. Single event uses better direction and valid submission only. Invitation states Sent/Pending, Accepted, Declined, Cancelled, Expired. Active duel screen: side-by-side athlete cards, official event ranks, relevant starting bests, new eligible results within duel window, time remaining, event rules, Submit from Journal action, pending validation badges, comparison bar/table and chat shortcut. Do not count old bests unless rules explicitly allow; default demo uses recorded eligible activity within start/end. At deadline show awaiting verification if pending mark may affect outcome, then Final / Tie / No eligible result / Cancelled; label demo tie policy. Winning does not grant official tier or XP. Notify invitations, acceptance, meaningful update and result, not pressure to train. Allow decline, leave/cancel under clear conditions, report abuse. Never require repeated maximal effort. Offer lower-pressure friend challenges as alternative.

### 7.11 Promotion and share card

After approved mark improves official tier, show optional celebration with emblem transition, “Gold → Diamond”, event name, category, accepted result, prior result and date. Include View event, Share, Done; do not auto-publish. If same tier but improved best, show PR/competition best update, not promotion. Use one celebration per actual transition. Share card includes official status and safe visibility preview; no raw bodyweight, private notes or evidence video by default. Update top-three official ranks on Profile deterministically by tier; tie among equal tiers use user-selected or stable event order, not comparing unlike kg/time. Allow user to feature preferred one among tied ranks as design proposal. Achievement conditions use official rank only where rank achievement specified. Invalidation updates current rank and board; historical earned badges that rely on revoked mark must be reviewed or marked revoked according to future policy, not quietly falsified.

### 7.12 Rankeds acceptance tests

Test threshold equalities, just below/above, category upper boundaries, last open class, missing/invalid inputs, actual vs estimated, source deletion, duplicate submissions, pending vs approved, rejected and appealed, GPS/manual distinction, verified-only, category switching, ties, different exercise units, no mark, Titan and rank promotion. Confirm 765 records loaded, 21 events, five sports, no MMR. Use one known source example above and automated table validation. Render mobile calculator, event detail, board, review and duel screens. The full workflow must visibly connect Journal → mark → pending review → simulated approval → official rank → Profile → optional share. Changing a leaderboard filter must change real rows and not merely highlight a chip.

## 8. CHALLENGES — the non-ranked motivation layer

### 8.1 Purpose and distinction

Challenges encourage participation, learning, consistency and social connection. They are not official threshold ranks and may reward completion without maximal performance. Support personal, one-to-one friendly, public community, private group and optional team challenges; separate competitive Duels in Rankeds. Challenge hub reached from Home active challenges, Explore open challenges and community page. Provide tabs My Challenges, Discover, Invitations, Completed and Create. Avoid duplicating an entire challenges nav if secondary route suffices.

### 8.2 Challenge catalogue and details

Card: cover image or meaningful sport illustration, title, concise objective, sport, start/end, participant count, progress if joined, status Upcoming/Active/Completed/Ended, action View/Join. Demo mix: “12 Workouts This Month” (count completed qualifying sessions), “50 km Running” (sum valid running distance), “100 km Cycling”, “Four Consistent Weeks” (meet weekly goal), “Try Three Sports”, “Train Together” (group participation). Do not require daily training, unsafe volume or leaderboard-based pressure. Detail: hero cover kept compact, creator/community, objective and progress bar, exact inclusion/exclusion rules, eligibility, date/time zone, privacy (who sees progress), participants, recent authorised updates, join/leave/share actions. Use personal progress prominent even if optional friendly board shown. No invented winner rule; group challenges can show collective progress without ranking members. For mixed sport avoid summing incompatible units.

### 8.3 Create and join flow

Create form: title, short description, scope (personal/friends/group/public), sport/type, metric, target, time window, eligibility, optional cover, invitees, visibility. Provide example values, preview and confirm. Validate target/date/units and avoid unsafe targets; public moderation is future requirement. Join: inspect rules, opt in to sharing specific progress, confirm; if private/invite-only handle request. On joining add active list and show progress according to documented demo rule: only qualifying activities within challenge start/end and membership period unless challenge explicitly says otherwise. Do not award duplicate credits for imported/manual duplicate. Leave: confirm progress visibility and historical participation retention. Completion: evaluate from eligible saved activities, notify once, offer share/achievement; user may dismiss. If underlying data corrected, recalculate and show adjusted progress. Handle late joining, expiry, no participants, deleted challenge, private community permission changes, suspended challenge. If goal count completed, bar caps at 100% but actual total can be shown separately. No fake live participant counts; demo data labelled.

### 8.4 Acceptance tests

Join a distance challenge, save a qualifying run, verify progress updates once, edit distance and observe recompute, leave and remove active card, complete another challenge and unlock the exact eligible achievement. No challenge action directly changes official rank. Recovery/rest does not produce failure-shaming copy.

## 9. ACHIEVEMENTS — the complete long-term collection

### 9.1 Catalogue and semantics

Use Appendix B's full 180 entries, translated into English while preserving IDs, original names, categories, requirements and hidden flags. Nine categories: Consistency 18; Journal & Mindset 18; Strength 18; Calisthenics & Streetlifting 18; Running & Endurance 18; Cycling 18; Explorer & Multisport 18; Community 36; Rankeds & Challenges 18. Total 180; 24 hidden entries. The reference mock-up's earlier 162 denominator is not the final catalogue. Do not collapse to a handful of sample badges or add random milestones. An achievement is a recognition of a specific accomplishment, not a rank, XP multiplier or premium entitlement. Preserve unique ID even if wording is revised later. Separate catalogue (immutable definition/version) from user's award state (earnedAt, evidence reference, progress, status). Demo seeded achievements must be backed by consistent demo counters/activities or labelled fixtures, not arbitrary progress bars.

### 9.2 Collection visual layout

Profile → Achievements. Top row compact “Achievements” plus earned / 180. Next up panel with badge, name, actual progress (e.g. Iron Habit 8/10 strength sessions) and short remaining requirement. Three compact totals: Earned, Remaining, Collection %. Filter category dropdown/chips and states All, Earned, In Progress, Hidden. Search by visible name; do not leak hidden names via search suggestions. Grid 3 columns mobile if legible, 4–6 desktop, consistent badge sizes and quiet card borders. Each tile: icon/emblem, short name, earned marker/date or progress fraction/bar; hidden locked tile shows mystery symbol and “???”; do not display hidden requirement or artwork until unlocked. Show overall progress numerator based on earned unique IDs, denominator 180, percentage rounded consistently. Filter count changes grid, not global total. Category details can show `earned in category / total category`. Do not show twenty massive panels or lengthy condition text inside every tile.

### 9.3 Visual badge system

Create reusable vector badge shapes and category motifs: flame/stone for consistency, book for journal, barbell for strength, rings/pull-up for calisthenics, route/runner for running, wheel for cycling, compass for multisport, group/heart for community, crest for competition. Distinct progression levels within category (outline, bronze/silver/gold-like depth) without confusing badges with official rank emblems. Earned badge full colour with restrained outline; progress badge muted but legible; locked known badge low saturation with requirement on detail; secret badge monochrome lock. Design unique variations within system for all 180 rather than same emoji for every item. Badge detail modal: artwork, title, category, condition, actual progress, earned date, related activity if owner, Feature on Profile / Remove Feature, Share if earned; secret pre-unlock only “Keep exploring DYTHOS to discover this achievement.” On mobile bottom sheet scrolls; focus trap and close.

### 9.4 Rule engine and counters

Evaluate achievements from domain events after committed state changes, not on arbitrary page views, except source explicitly describes reviewing an older reflection. Use idempotent award keys (userId, achievementId); multiple triggers in same save never duplicate. Use unique completed sessions, distinct exercise IDs, distinct sports, distinct users, genuine external interactions, correctly bounded date windows and unit conversions. Maintain evidence/provenance. Interpret source conditions faithfully. Suggested provisional counting definitions (mark as assumptions): completed workout = saved nonempty completed activity; strength session = declared strength sport or actual strength sets under consistent classification; reflection = nonblank saved note; distinct sports use stable discipline IDs; a week starts Monday in user's timezone; “meet weekly goal” uses stored goal target for that week; streak = consecutive qualifying periods with rest-friendly weekly goal, while any separate workout-day streak must be clearly defined. Do not silently use one definition for different catalogue conditions. If a requirement is ambiguous (e.g. 25 leg sessions, different GPS routes, equivalent PR comparison, review older note, rank approval history), implement transparent configurable demo rule or mark Pending rule. Do not replace with arbitrary thresholds. Maintain earned status historically when a legitimate accomplishment remains valid; fraudulent/duplicate/deleted evidence needs explicit policy and review rather than silently awarding/revoking. Store event times in UTC and evaluate local time conditions with recorded timezone. Distinguish creator's own interactions from received engagement; a user's self-like or fake demo duplicate does not earn “received likes”. Hidden requirements are protected in production; client-side catalogue is demo only.

Counter families needed: completed activity counts; weekly goal completion streak; distinct active months; gaps between sessions; time-of-day/weekend combinations; nonblank reflection counts; rating counts and differing consecutive ratings; combined note+rating count; strength session counts; completed loaded sets; comparable PR count and load improvements; named exercise session counts; holds/reps within session; running/ride individual distances and cumulative distances; best times at comparable distances; GPS route/city diversity only with consent; multisport combinations by week/month; distinct exercises; followers and following; authored post/media type counts; received valid likes/comments/reposts/views; unique commented-on authors; completed friend challenges; joined competitive participation; first submitted mark; official rank tiers; actual promotion events; eligible leaderboard position; approved video/community marks by distinct event. Avoid calculating video views from merely loading poster; define a demo view event and future anti-fraud policy. If some events need real backend, show rule as not evaluated automatically, not fake complete. Use explicit progress for count-based rules (e.g. 7/10); binary rules show not yet/earned or meaningful milestones. For secret progress don't expose condition indirectly.

### 9.5 Event-to-achievement examples

- Save first completed workout → First Step if not earned; first strength session also Iron Beginner; first actual loaded set also First Lift if present.
- Add first nonblank reflection → Dear Diary; rate satisfaction first time → How Was It?; same completed session with both → Full Reflection. Saving draft does not qualify.
- Save a 5 km run → relevant distance milestones only if exact requirements met, and cumulative distance updates. A manual run can count personal achievements if catalogue does not require GPS, not official rank.
- Save 10th strength workout → Iron Habit; update next-up panel to actual closest achievable visible target.
- Receive new genuine like on public post → applicable received-like counters; own like doesn't count.
- Achieve approved Diamond → Diamond Elite if not already earned; pending Diamond not enough. First promotion needs actual previous official lower rank, not first unranked result (proposed interpretation).
- Approve first eligible community-verified mark → Community Approved hidden award; GPS alone is not community approval.
- Complete a challenge → Challenge Accepted; participating alone is not completion.

### 9.6 Unlock experience and profile display

Batch achievement unlocks after transaction: toast/short drawer “Achievement unlocked” with one badge, or “3 achievements unlocked” and list, View collection / Dismiss. During active workout do not obstruct set input; defer celebration until completed save. Mark new awards until viewed. Feature a small chosen set on profile, distinct from top-three ranks. Share badge card with no private underlying activity details by default. Respect notification settings. No lootboxes, random reward mechanics, paid badges masquerading as earned athletic accomplishments or shame for rest. A user can disable animations and keep achievements private. Test catalogue count, hidden count, filters, progress, unique award, unlocked secret reveal and no duplicate on refresh.

## 10. PROFILE — athlete identity, not another analytics dashboard

### 10.1 Header and own/other profile distinction

Profile must look like an attractive athletic identity page. Header: cover image optional (desktop 3:1 crop, mobile compact), avatar overlapping or adjacent without obstructing name, display name, @handle, short bio, up to three favourite sport chips, followers/following counts, action row. Keep bio 2–3 lines with expansion. Do not use a huge full-width banner that pushes all content below fold. Own profile: Edit Profile, Create (opens Post/Story choice), Share, Settings overflow. Other: Follow / Requested / Following, Message (if allowed), Challenge (eligible and allowed), Share Profile, More (mute/block/report). Do not show edit/private saved actions to others. For private profile show permitted header and “This athlete's profile is private” with Follow Request; do not expose hidden posts, achievements, full workout history or competition data unless explicit policy. Request can be accepted/declined by owner in notifications; pending request cancellable. Own profile edit form: avatar, cover, display name, handle validation (unique in demo), bio, favourite sports max 3, optional broad location, privacy settings. Preview and Save, Cancel, invalid/duplicate handle feedback. Public and private profile setting does not automatically make all posts public/private without explicit clear policy; enforce strictest relevant audience.

### 10.2 Top-three ranks and athlete snapshot

Show three best official event ranks, primary badge larger and two secondary. Each card displays emblem, event label and tier; optional result/category if athlete opted to share. Example: Diamond Weighted Pull-up, Gold Weighted Dip, Silver 5K Running with consistent eligible marks. Top-three selection sort by official tier; ties use stable order or explicit feature choice. Never show pending as official. If no competition, substitute small neutral “Personal journey” with selected favourite sports or user-featured accomplishments, not grey badges suggesting failure. Link View Rankeds/Leaderboard. Below header may show 2–3 compact stats (workouts, current consistency, PRs) if public; avoid duplicating detailed Progress charts. Followers/following lists with search and Follow button, respect privacy and blocked users. Share profile link preview must not reveal private data.

### 10.3 Tabs and Posts

Tabs Posts, Achievements, Stats, Leaderboard. Maintain tab selection on navigation. Posts shows owner's publications reverse chronological, pinned post first labelled Pinned. Toggle Timeline/Grid for multimedia (grid thumbnails 3 columns, with video/play and carousel indicators; opening leads to full post detail). Filters All/Photos/Videos/Workouts optional. Use canonical post components and permissions. Owned post menu Edit, Pin/Unpin (one pinned as demo default), Change audience, Delete; other post menu standard actions. Reposts and quote posts display correctly. Pin does not reorder Home chronology. Empty own state “Share your first training moment” linking composer; empty other state neutral. Avoid forcing posting.

### 10.4 Post creation and story creation

Profile Create opens a sheet with Post and Story. Post composer: optional text (with clear character limit), media attachment(s) photo/video, select completed Journal workout, select public-safe PR/achievement/official rank/challenge summary. Allow preview of actual content and audience Public / Followers / Private; default conservative and remembered only with explicit control. Optional sport tag, exercise link, hashtags, mentions. If workout selected create automatic summary from source fields and allow hiding metrics; reflection not included unless separately explicitly selected and previewed. Use caption line breaks, alt text and optional captions for uploaded media. Show upload progress, cancel, retry and unsupported file/size errors; don't claim storage if simulated. Save Draft, Publish, Cancel with unsaved confirmation. Publish once, update Profile and eligible Home timeline, counters, notifications/achievement evaluation. Private publication appears only to owner; changing visibility removes it from other viewers' feed/search/bookmarks as needed. Story composer uses portrait preview, photo/video or visual workout/milestone summary, optional caption, audience and clear “Visible for 24 hours”; create from Profile and show in eligible story row. Story does not become permanent post automatically. Repost/quote from social action allowed as established interaction, and share from Journal opens the same composer with preselected summary, not a separate contradictory publishing system.

### 10.5 Stats — concise profile-level statistics

Provide summary cards and small monthly comparison, not full Journal charts. Required: completed workouts this month vs previous month with percentage change; current workout/consistency streak and historical best. Optional public snapshot: total workouts, total relevant duration, PR count, sport breakdown, running and cycling totals separately, selected favourite disciplines. Use real completed activity data and calendar months in local timezone. Percentage = (current−previous)/previous ×100 when previous positive; previous zero and current positive shows “First active month” or absolute count, not infinity; both zero shows no change or N/A. Define and label streak unit (e.g. consecutive weeks meeting goal as proposed recovery-friendly metric; a daily streak if used separately has distinct definition). Include date range. No public private reflection, satisfaction, bodyweight, exact route or exercise history unless expressly authorised. Link “View detailed progress” only for owner, leading Journal Progress. Other viewers see permitted aggregates, not raw diary. Achievements tab uses full section 9 with privacy controls. Leaderboard tab uses section 7 canonical board and same filters.

### 10.6 Private saved library

Profile menu → Saved. Tabs Posts, Videos, Tutorials, Routines, Collections. Bookmarks are private; no public count of user's saved items. Allow add/remove, collection creation/rename/delete, search/filter, open original content if still accessible. If deleted/permission lost, show unavailable item with remove option without leaking content. Routine bookmark vs imported editable routine are distinct: saved template appears in Journal Saved; link “Open in Journal”, don't create duplicate on every bookmark. Removing public bookmark does not automatically delete personal copied routine. Saved library not shown to other athlete. Preserve state across reload where possible.

### 10.7 Profile checks

Edit bio and three sports, reject fourth; follow/unfollow other athlete, private follow request and permission test; publish text/photo/workout and change visibility; pin and unpin; save/unsave content; verify monthly counts from workouts; top-three ranks reflect approved marks only; verify secret badge name hidden; share profile without private data. Profile must be visually rich on desktop and mobile, but use compact readable hierarchy and no repeated Progress dashboards.

## 11. CHAT, GROUPS AND COMMUNITIES

### 11.1 Direct message architecture and layout

Chat is a full primary area, not just a floating bubble. Desktop split: conversation list ~300–340 px and active conversation, optional detail drawer. Mobile: list → conversation screen with back; keep composer above safe-area and keyboard. List header “Messages”, search, New Message, tabs All/Unread/Groups/Communities (optional Requests). Rows show avatar, name, last message preview permitted to user, time, unread count, muted/pinned indicator. Sort by most recent permitted message; preserve unread when merely scrolling list. Empty state with find athlete/start conversation. New Message: search accessible athletes, select recipient, show permission/request state; no unsolicited messages if settings disallow. Conversation top header avatar/name, optional online status only with consent, details menu. Messages grouped by date/time, own/other alignment, readable bubbles, small timestamps, reply references, delivery states (Sending/Sent/Failed, real Read only if backend or labelled simulation). Compose text, emoji optional, attach photo/video, share existing permitted workout/post/profile/routine/challenge/duel; show preview. Enter send / Shift+Enter newline desktop as sensible, mobile send button. No blank messages; preserve draft per conversation; retry failed send without duplicate. Scroll to latest when near bottom, show new-message indicator when reading older. Support reply, reaction, copy, edit/delete own (clearly define demo), report, mute, block, search messages. Do not claim end-to-end encryption or delivery to real users in local prototype.

### 11.2 Message cards and privacy

Shared publication card contains small media preview, author, title/caption excerpt and link if recipient authorised. Workout share uses approved summary only; no private notes. Duel invitation card shows event, deadline, Accept/Decline, state update in both chat and Rankeds. Challenge invitation shows goal/date and View/Join. Profile card shows permitted name/avatar/sports. If source later private/deleted, render unavailable placeholder, not cached sensitive data. Permission checks applied for every participant, not just sender. Block prevents new messages, removes suggested interactions and applies policy for historical messages. Reporting opens reason/details, confirmation, optional block. For unsolicited requests show separate inbox and accept/decline/block. Keep mute local to notification preference, not changing membership.

### 11.3 Group chat creation and management

New Group: choose members (visible eligible users), group name required, optional image/description, preview and Create. Show membership and invite acceptance where appropriate; do not auto-add disallowed users. Group header member count and details. Group details: member list, shared media/links, pinned messages, mute, invite link simulation, leave group, report, admin actions. Roles owner/admin/member (proposed demo roles); owner can change name/image/description, invite/remove, grant/revoke admin, pin/unpin; member can send if permitted, mute/leave/report. Owner transfer or delete confirmation before leaving sole ownership. Removed users cannot receive new messages. Use stable group IDs, permissions, membership timestamps. Group messages can reference shared routine/challenge/duel, but joining group does not automatically share private diary. Group creation should be functional in demo, with new conversation list row and sent message visible.

### 11.4 Sports communities

Communities are more structured than group DMs. Discovery can be surfaced in Explore search or Chat Communities. Cards: cover, name, sport, short description, membership count, public/private, Join/View/Request. Detail: header and tabs Overview, Channels, Routines, Challenges, Members; compact community guidelines and announcement preview. Example communities: Streetlifting Club, Hybrid Athletes, Road to Marathon, Cycling Endurance, Strongman Training, local Barcelona sports club (fictional). Channels suggested #general, #training, #technique, #routines, #challenges, #announcements; not every community needs all. Roles Owner/Admin/Moderator/Member; announcement write permission restricted. Private channels obey role membership. Join requires rules acceptance and request if private; leave updates access. Create community: name, sport, description, cover, public/private, choose default channels, initial invitees, guidelines, confirmation. Management: edit, members, roles, channel create/rename/delete, moderation reports, remove/ban, transfer ownership. Keep scope practical: functional text channels and group creation in prototype; voice calls/live streaming/event scheduling are optional future placeholders, not required. Do not make a full Discord clone or overwhelm new user with excessive channels. Community challenge links to same challenge engine, shared routines to same template import. No real-time delivery claim unless implemented.

### 11.5 Chat acceptance tests

Start direct chat, send message, navigate away/back, verify retained history/draft; create group and send; create community and channel, member-only visibility; accept duel invite from message and see Rankeds update; shared private/deleted post inaccessible; mute/leave/block state behaves consistently. Show realistic seeded conversations without claiming real communication.

## 12. NOTIFICATIONS AND COMMUNICATION PREFERENCES

Top bell with unread indicator; click opens panel desktop or full screen mobile. Group tabs All, Social, Competition, Challenges, Achievements, Training, Messages (or compact filters). Row avatar/icon, concise action text, context/time, unread marker; click marks read and navigates to authorised object. Group repetitive likes/comments where sensible (“Maya and 3 others liked your workout”), not many identical pushes. Types: received likes/replies/mentions/reposts, follow/request/accepted, friends' relevant activity, challenge invite/result/completion, duel invite/accept/result, mark submitted/review/approved/rejected/appeal, achievement unlocked, scheduled workout reminder (opt in), new message. No self-notification or duplicate on reload. Mark individual/all read, filter unread, clear optional history, settings. If target removed/private, safe fallback. Notification preferences categories, in-app/push/email (only real if supported), frequency/digest, quiet hours, timezone, scheduled reminder per routine. No real push permission on demo unless available and requested. No manipulative “You're losing your streak” or fake urgency. Critical account/security notice separate from marketing opt-in. Show no-notifications empty state. Test unread counts across shell and message list, marking read, navigation and disabled category.

## 13. ONBOARDING, PERSONALISATION AND RETURNING USER EXPERIENCE

The prototype should open directly into a populated Home for convenient review, with optional “Try onboarding” and Reset Demo in settings. Production onboarding proposed flow: welcome (logo, one-line value), create/sign in, select up to three favourite sports, select interests (track, improve, discover, community, compete, consistency), optionally set weekly target, choose privacy defaults, suggested athletes, finish. Allow skip optional steps; do not collect bodyweight, competition division, location or health data until relevant feature explicitly requires it. No compulsory follow, posting, competition, contact sync or subscription. Use 3–5 short screens, progress indicator, back, accessible controls and clear consent. Returning user lands on last or default Home; active workout resume takes precedence through visible strip, not forced navigation. If no data, guide to one useful action (start workout, follow athlete, discover routine), not checklist of 20 tasks. Personalisation based on explicit interests and interactions with controls; do not use sensitive bodyweight/health to optimise social feed. User can manage interests, reset recommendations and select units. Demo account switch among seed athletes (clearly labelled) enables viewing own/other profile, review simulation and privacy tests, not actual authentication.

## 14. SETTINGS, TRUST, SAFETY, PRIVACY AND ACCESSIBILITY

### 14.1 Settings IA

Use grouped list: Account (profile/security), Privacy (profile/posts/workouts/stats/location/competition/contact), Notifications, Training preferences (units, week start, timers), Appearance/accessibility, Interests/recommendations, Connected devices, Subscription, Help/Community Guidelines, Terms/Privacy Notice, Export data, Delete account, Demo controls. Each item opens functional setting or labelled future screen. Use switches with immediate feedback for simple preferences, explicit Save for multi-field form, confirmation for destructive actions. Don't show fake success for unsupported security/password/payment integrations. Offer English UI now; architecture ready for Spanish/Catalan and local formatting. Canonical stored values unaffected by language/units.

### 14.2 Access-control matrix (production requirement, demo simulate)

| Data | Owner | Approved follower | Other public user | Eligible reviewer | Default proposal |
|---|---|---|---|---|---|
| Basic profile | Yes | According to settings | According to settings | Minimum permitted | Public basics if user chooses public profile |
| Public post | Yes | Yes if not blocked | Yes if permitted | Normal public access | Explicit audience at publication |
| Followers post | Yes | Yes if approved/allowed | No | No special access | Followers-only selectable |
| Private post | Yes | No | No | No | Private selectable |
| Raw workout / notes / satisfaction | Yes | No unless specific share authorised | No | Only narrowly scoped evidence if required, never private note | Private |
| Shared workout summary | Yes | Per post audience | Per post audience | Normal authorised access | Explicit share |
| Raw GPS / precise start/end | Yes | No by default | No | Restricted validation service as needed | Private |
| Public route preview | Yes | Per authorised share | Per authorised share | Per authorised share | Hide sensitive start/end or entire route |
| Bodyweight / competition division | Yes | Only opted-in fields | Only opted-in fields/category required for public entry | Minimal evidence if necessary | Private exact weight |
| Submitted competitive result | Yes | Per competition visibility | Per eligibility/visibility | Minimum necessary evidence | Explicit opt-in before submission |
| Bookmarks / drafts | Yes | No | No | No | Private |
| DM / group messages | Participant under permission | Only if participant | No | Not by sporting review role | Restricted membership |
| Secret locked badge condition | Not revealed in UI | No | No | No | Hidden until unlocked |

Implement a central `canView(actor, entity)`/`canInteract` policy for demo, apply to feed, search, direct links, reposts, shares, notifications, profile, leaderboard, community and bookmarks. UI hiding is not production authorisation; real backend must enforce permissions, storage access, signed media URLs, role membership, consent and deletion. Minimise personal data; collect only for a clear purpose; let users revoke permission and disconnect wearable. If sharing route, provide preview and control hide first/last segment or entire map; never expose precise home address or infer public territory from private GPS. Avoid public visibility of weight by default; competition category may be needed only after explicit participation explanation. No private reflection in public summary unless intentionally selected and reviewed. Provide access/export/delete workflows and retention policy placeholders for actual legal counsel. Prepare for applicable European data-protection and online-platform obligations, including appropriate consent/other lawful basis, moderation/appeals, age eligibility, reporting, data minimisation and rights handling; do not claim regulatory compliance from UI screens alone. Age rules and youth safeguards need separate approval before launch. Demo adult fictional users only. No real collection of sensitive data required for prototype.

### 14.3 Moderation and abuse reporting

Every public post, story, video, comment, profile, community, message and competitive evidence has context-specific Report action; categories spam, harassment, discrimination, impersonation, dangerous content, fraud/invalid mark, inappropriate media, copyright, other. Show reason and optional text, submit confirmation, option block/mute. Do not expose reporter identity to reported person. Prototype records report locally and shows labelled mock review state. Production plan: rate limits, human moderation queue, audit trail, appeals, content restrictions and safe handling of evidence. Distinguish social report from invalid performance vote. Never make popularity a substitute for technique/safety validity. Avoid promotion of harmful comparison, harassment, extreme exercise challenges or deceptive creator claims. Provide community guidelines summary and links placeholders to approved legal texts; avoid writing fictional company details or declaring compliance. For any serious issue show appropriate support/report channels, not a fabricated emergency service.

### 14.4 Accessibility and inclusive design

Aim WCAG 2.2 AA as design/test goal, not certified claim. Semantic heading structure, named buttons/icons, visible keyboard focus, logical tab order, dialogs with focus trapping/restoration and Escape, accessible range controls, screen-reader-friendly table/chart summaries, captions/transcripts for video, alt text, colour contrast, text zoom, 44 px preferred touch target, reduced motion, data saver and autoplay controls. Do not use colour alone for rank/validity/calendar status. Accessible alternatives to drag, swipe and hover. Timer actions do not require precision taps. Avoid heavy animations, flashing, rapid sounds. Show errors next to inputs and summary where needed. Ensure low-literacy compact microcopy. Mobile keyboard must not cover save/send/finish. Different sports/body types/experience levels represented; no shaming empty states.

## 15. MONETISATION AND FUTURE PRODUCT EXTENSIONS

Business-plan reference: freemium; provisional premium price €6.99 monthly and €69.99 annually, configurable. Product design proposal: free core logging, history/basic analytics, social interaction, Explore, competition, basic achievements and messaging; premium could offer advanced long-range analytics, deeper comparisons, custom plans, extra wearable/reporting features, customisation and approved educational content. Do not gate official rank, verification fairness, leaderboard positions or ability to export/delete data behind payment. No paid win/XP/rank/approval. Subscription screen reached from Settings/profile, concise comparison, price and billing period, terms/cancel/restore state if actual service supports; demo labelled, no real charge. Avoid popups during active workout, dark patterns, fake discounts, countdowns or hidden recurring billing. No advertising by default in demo; if future sponsored content, label clearly, avoid sensitive targeting and protect Home's following-feed purpose. Integrations, AI coaching, coach/club tools and B2B are future architecture opportunities, not necessary to make prototype useful. Do not turn the app into a medical advice tool. Maintain core usefulness for free and private users.

## 16. DATA ARCHITECTURE, STATE AND IMPLEMENTATION QUALITY

Prefer React/TypeScript if supported, modular components, design tokens, clean domain logic separate from presentation, standard routing and accessible forms. If environment only supports another frontend stack, implement equivalent behaviour. Use no external credentials/secrets; store demo data locally where supported; no invented API. Use a seed dataset and schema version, safe initialisation and explicit Reset Demo confirm. If local persistence unavailable, show session-only limitation. No real personal information in fixture. All objects stable IDs, timestamps, source provenance; use normalized relationships, not duplicate conflicting arrays. Use canonical units kg/metres/seconds and format for display. Store visibility on entities, not inferred from page. Treat null/unknown distinctly. Use transaction-like update or event reducer; prevent double mutations, derive counts from data or consistent fixture counters.

### 16.1 Suggested domain schema

| Entity | Core fields / relationships |
|---|---|
| User | id, handle, displayName, avatar, cover, bio, favouriteSportIds ≤3, profileVisibility, preferences, optional broad territory, account status |
| Follow | actorId, targetId, pending/accepted/declined, createdAt; unique pair |
| Block / Mute | actorId, targetId, type, timestamps |
| Media | id, ownerId, kind, URL or local blob, poster, duration, alt/captions, upload state, audience |
| Post | id, authorId, type, caption, mediaIds, optional linked summary/source, originalPostId, tags, visibility, created/editedAt, pinned, status |
| Story | id, authorId, mediaId, linked summary, audience, createdAt/expiresAt; viewed records |
| Reaction / Vote / Bookmark | actorId, targetId, kind, createdAt; uniqueness by relevant pair/type |
| Comment | id, authorId, postId, parentId, text, created/editedAt, status |
| Exercise | id, name, sport, equipment, muscles, measurement mode, eventId optional |
| Routine | id, ownerId, sourceRoutineId, ordered prescriptions, folder, version, notes |
| Plan | id, ownerId, routineId or snapshot, recurrence, timezone, exceptions |
| Workout / Set | activity id, owner, sport, time/status, source, ordered set records, satisfaction, private reflection, visibility |
| CardioActivity | id, owner, sport, distance, elapsed/moving seconds, GPS provenance/quality, private route, public preview |
| Goal | id, owner, metric, event/exercise, target, direction, baseline, start/end, state |
| Threshold | version, eventId, division, weight category if applicable, tier, value, metric/direction |
| CompetitiveMark | id, owner, source activity/set, eventId, division, bodyweight/category at time, raw result, potential tier, threshold version, eligibility status, evidence, consent, timestamps |
| Validation / Review | markId, reviewerId, decision, reason, ruleVersion, timestamp; unique vote per reviewer |
| OfficialResult | derived best eligible mark per athlete/event/division/category, rank and board position by filter |
| Duel | id, inviter/opponent, event(s), rules, time window, invitation/result status, eligible mark references |
| Challenge / Membership | challenge metric/target/window/scope/rules, member state, derived progress, completion |
| Achievement / Award | catalogue id/category/name/condition/hidden, user progress/earnedAt/evidence/status |
| Conversation / Membership / Message | conversation kind, participants/roles, message sender/body/attachment/reply, timestamps, read/delivery status |
| Community / Channel | owner, rules, visibility, members/roles, channels, messages, routines/challenges links |
| Notification | recipient, type, related item, actor, time, read status, dedupe key |
| Report | reporter, target, reason/details, status, audit; restricted access |
| Preferences | units, locale, privacy, notification, accessibility, video autoplay, interests |

### 16.2 Shared event/reducer contract

Implement meaningful transitions, e.g. FOLLOW_REQUESTED/ACCEPTED/REMOVED; POST_CREATED/EDITED/DELETED/VISIBILITY_CHANGED; STORY_VIEWED/EXPIRED; POST_LIKED/UNLIKED; VIDEO_VOTED; BOOKMARK_TOGGLED; ROUTINE_IMPORTED/EDITED; PLAN_UPDATED; WORKOUT_STARTED/SET_UPDATED/SET_COMPLETED/WORKOUT_SAVED/EDITED/DELETED; ACTIVITY_IMPORTED; GOAL_UPDATED; MARK_SUBMITTED/REVIEW_RECORDED/MARK_APPROVED/MARK_REJECTED/MARK_WITHDRAWN; DUEL_INVITED/ACCEPTED/FINALISED; CHALLENGE_JOINED/PROGRESS_RECALCULATED/COMPLETED; AWARD_EARNED; MESSAGE_SENT; COMMUNITY_CREATED; PERMISSION_CHANGED. Only saved/committed valid events trigger lasting counters. On WORKOUT_SAVED: validate and persist one record → update exercise history/PRs → derive period stats/goal/challenge progress → evaluate achievements → identify eligible competitive candidates (do not submit automatically) → expose optional share. On MARK_APPROVED: update official selection, board, top-three ranks, rank achievement, notification, promotion if true. On FOLLOW_ACCEPTED: feed/stories/allowed access updates. On visibility/block change invalidate cached accessible content. On source edit/delete re-evaluate affected derived stats and mark eligibility. Avoid hidden automatic public side effects. Keep event handlers pure/testable where possible.

### 16.3 Persistence, security and performance

Local demo: versioned JSON state, persist small metadata, avoid storing large video as base64 in localStorage; use supported blob storage or clearly labelled temporary media preview. Handle quota/storage denied with warning, keep current session usable, offer demo export/reset. No passwords/payment data. Production needs authenticated API, database constraints, access controls, upload scanning, moderation tools, audit, secure media/CDN, reliable backups, device integrations, GPS validation, race condition protection, rate limiting, consent and deletion. Separate production roadmap from implemented features. Efficient render: lazy load media, one video playback, paginate feed/boards, memoise derived charts, responsive images, debounce search, stable list keys, avoid huge DOM for 765 threshold rows or 180 badges if not visible, preserve scroll, use skeletons and predictable loading. Test refresh with active timer and draft. If environment supports offline mode, label pending synchronisation and prevent duplicates; otherwise local demo only. Never state that real backend, moderation, payments or multi-user sync works unless actually provided.

## 17. DEMONSTRATION CONTENT — make it look like a real populated app

Create coherent fictional adult athletes with unique avatars, sports and plausible records. Suggested fixtures (verify every rank against Appendix A before display; example profiles are fictional): Maya Torres (@maya.moves), Streetlifting and Running; Alex Reed (@alexstrength), Powerlifting; Sofia Chen (@sofia.run), Running; Liam Brooks (@liamrides), Cycling; Elena Novak (@elena.strong), Strongman; Noah Silva (@noah.hybrid), hybrid training; Priya Patel (@priyatrains), beginning strength and walking; Daniel Costa (@danielcalis), Calisthenics. Current demo user may be “Alex Morgan” or another fictional name; do not use actual user's personal information. Include at least 8–12 athlete profiles, 20–30 distinct mixed-media feed posts, 6–10 active stories from eligible followed athletes (plus seen and expired test fixture), 12–20 Explore video records with distinct visual assets and some actual playable clips if possible, 12 routine templates across sports, 20–30 historical completed workouts across multiple months with exact sets, several cardio activities with synthetic routes, 5 goals, all 180 badge definitions, several legitimate earned/progress states, multiple official/pending/rejected marks, leaderboards across events/divisions, 3–5 duels in different states, 6–8 challenges, 5 conversations, 2 group chats, 3 communities, 10–15 notification fixtures. These numbers are suggested seed coverage, not artificial claims of real community size. If assets limited, prioritise quality and coherent data over fake quantity.

Seed meaningful examples with exact linkage: demo user Male 84 kg with +55 kg Gold official Weighted Pull-up and a new +57.5 kg eligible personal PR pending video review; two other official event ranks with actual corresponding values; one planned Monday routine, previous completed version with comparable sets; one private reflection; one public shared workout summary; one running 5 km exact-distance synthetic GPS activity; one manually entered 5 km ineligible for Rankeds; one active challenge nearing completion; one earned secret badge; one hidden locked; one private athlete with pending follow request; one deleted post referenced by bookmark; one private shared item in chat which becomes inaccessible after visibility change. This allows all critical transitions to be demonstrated. Store a consistent clock or relative fixture dates so 24-hour stories and active challenges remain meaningful; mark demo date handling clearly. No fabricated real people, testimonials or real GPS addresses. Use English authentic short captions (e.g. “First clean +35. Finally.”, “Easy miles before work.”, “Technique session today.”) rather than generic filler paragraphs. Use actual images/illustrations and not rows of identical placeholder blocks.

## 18. QA, ACCEPTANCE AND DELIVERY CONTRACT

### 18.1 Screen coverage checklist

Build Home desktop/mobile, story viewer, post detail/comments/media, Explore Discover video, Browse sections, topic/search/results, routine detail, review queue/detail, Journal Log/calendar/day, workout start sheet, live set editor, exercise picker/detail, completion/satisfaction, completed workout three charts, Saved routine editor and weekly planner, Progress exercise/period filters and goal form, cardio recording/demo summary, Rankeds overview/event standards/calculator/board/mark submission/status/duels/promotion, challenges hub/detail/create, Profile own/other/private/edit/composer/achievement grid/detail/stats/leaderboard/saved, Chat list/conversation/group creation, community detail/channels/membership, Notifications, Settings/Privacy, onboarding/demo reset. Include empty/loading/error/permission states for each primary flow. Don't stop at mockups or static cards.

### 18.2 End-to-end test scenarios (execute within available environment)

| Test | User action sequence | Expected outcome |
|---|---|---|
| Social discovery | Explore clip → Follow creator → Home | Eligible posts/story appear in chronological following feed; no unauthorised content |
| Story lifecycle | Open unread story → pause → reply → close → advance demo expiry | Seen indicator updates; reply in chat if allowed; expired content unavailable |
| Social action | Like, comment, quote, save, unlike, change post audience | Counts and saved state consistent, visibility enforced, no duplicates |
| Routine import | Explore routine → Save → Journal Saved → edit → schedule Monday | Editable copy with attribution, calendar planned, source/history unaffected |
| Live workout | Start routine → fill 4/6 sets → timer → navigate away → resume → finish | Draft and time retained, progress correct, save one session |
| Reflection | Finish → satisfaction + private note → Share summary | Note saved privately, not in public preview, graphs updated |
| Progress | Open completed session → inspect three charts → period/exercise filter | Actual comparable data and correct units, missing data handled |
| Strength threshold | Male 84 kg pull-up 55 → 57.5 → submit | Gold official persists, Diamond potential pending; no estimate accepted |
| Validation | Attach demo evidence → reviewer vote → labelled admin approval | No self/duplicate review, official mark updated only after mock approval |
| Cardio | Manual 5K → try submission; synthetic GPS 5K → demo check | Manual not eligible, GPS-labelled demo path separate, no weight category |
| Leaderboard | Change sport/division/category/scope/verified-only | Results filtered and recomputed from eligible marks, no incompatible fields |
| Duel | Invite from athlete profile → accept via chat → qualifying result → final | Correct status, same event comparison, no rank points for victory |
| Challenge | Join → complete eligible activity → progress/achievement | Updated once; private note not leaked; no official rank change |
| Achievements | Earn 10th strength session; filter catalogue; hidden badge | Iron Habit once, all 180 entries, hidden requirement concealed |
| Profile | Edit sports max 3; view top ranks; publish/pin/share | Correct profile and official ranks; pin not Home order; permissions |
| Group | Create group → send message → create community/channel | Functional local history, members/roles; unauthorised viewer denied |
| Privacy | Switch to other demo actor after making post private/block | Feed/search/direct link/bookmark/share/notification all enforce access |
| Resilience | Refresh active draft; invalid input; failed media; empty filters | No data duplication, clear errors and recovery, honest limitation |
| Responsive | 360/390/430/768/1280/1440 px, keyboard, text zoom | No page overflow, legible, controls reachable, media sized appropriately |

### 18.3 Visual and functional final review

Check first viewport at desktop and mobile: Home has stories + large media, no walls of text; Explore has immersive video, not grid-only; Journal makes set entry the focal point; Rankeds uses distinctive emblems and precise labels; Profile reads as sporting identity; Chat feels like messaging. Remove redundant explanatory text, oversized boxes, repeated headers, unnecessary badge labels and duplicate metrics. Keep design tokens consistent. Inspect all main routes, mobile navigation, scroll, keyboard, modal close, media playback, buttons and state transitions. Every visible CTA does something relevant or is disabled with explanation. No fake data claims, nonfunctional placeholders presented as working, arbitrary rank thresholds, fake engagement counts or live-service promises. Fix errors found before delivery. Do not dump this specification onto UI; use it to create concise interfaces.

### 18.4 Deliverables and implementation report

Deliver a runnable/interactive application in the available design environment. Use the actual logo and appendices. Provide a short implementation report: implemented, simulated, pending backend, missing media/integration, sporting rules still requiring approval, assumptions, tests executed and known failures. If possible expose a demo walkthrough or optional guide in settings (not an intrusive Home overlay). Include clear local reset and optional export. Provide reusable components/design tokens and data models if code available. The final response should show the application, not only a textual description. Do not stop because a production backend is unavailable; deliver the best transparent interactive prototype.

**Final creative standard:** DYTHOS must feel like the place where athletes build their sporting identity. Visually memorable, socially engaging, genuinely useful for training, fair in competition, and respectful of the user's control. The Home timeline is visual and compact; Explore is immersive; Journal is efficient; Rankeds makes achievement meaningful. Every primary area connects through actual data and interactions. Own Your Journey.

---

## APPENDIX A — EXACT PROVISIONAL COMPETITION REFERENCE DATA

The following compact groups are generated from the actual workbook's strength and cardio data tabs. Each row represents five threshold records in tier order Bronze, Silver, Gold, Diamond, Titan. All thresholds and bodyweight classes are provisional. kg thresholds are minimums; cardio seconds are maximums. Initiate is below Bronze for an otherwise eligible mark, Unranked is no eligible mark. Open upper bound `open` represents the workbook's sentinel 999 (not an actual maximum). `refKg` is the workbook's reference weight, retained for traceability, not used as a substitute for the athlete's measured/declared weight. Category lower bounds are exclusive and upper bounds inclusive. Do not modify values, interpolate or invent thresholds. Use these tables as demo data, version `provisional-v1`. Event keys are stable identifiers proposed for implementation; English labels translate the supplied source event names.

### A.1 Event ID dictionary

| Sport | Event ID | Display name |
|---|---|---|
| Streetlifting | weighted-pull-up | Weighted Pull-up — 1RM |
| Streetlifting | weighted-dip | Weighted Dip — 1RM |
| Streetlifting | weighted-muscle-up | Weighted Muscle-up — 1RM |
| Powerlifting | bench-press | Bench Press — 1RM |
| Powerlifting | squat | Squat — 1RM |
| Powerlifting | deadlift | Deadlift — 1RM |
| Strongman | log-lift | Log Lift — 1RM |
| Strongman | axle-press | Axle Press — 1RM |
| Strongman | farmer-carry-20m | Farmer Carry — 20 m, total kg |
| Strongman | atlas-stones | Atlas Stones — 1RM |
| Strongman | super-yoke-20m | Super Yoke — 20 m, total kg |
| Running | run-5k | 5 km |
| Running | run-10k | 10 km |
| Running | run-half-marathon | Half Marathon |
| Running | run-marathon | Marathon |
| Cycling | cycle-10k | 10 km time trial |
| Cycling | cycle-20k | 20 km time trial |
| Cycling | cycle-40k | 40 km time trial |
| Cycling | cycle-100k | 100 km time trial |
| Cycling | cycle-60k | 60 km time trial |
| Cycling | cycle-80k | 80 km time trial |

### A.2 Strength thresholds (133 groups; 665 records)

CSV columns: sport,eventId,division,lowerKgExclusive,upperKgInclusive,refKg,BronzeKg,SilverKg,GoldKg,DiamondKg,TitanKg. The first lower bound is 0, and valid bodyweight must be positive. `open` is the unrestricted upper class.

```csv
sport,eventId,division,lowerKgExclusive,upperKgInclusive,refKg,BronzeKg,SilverKg,GoldKg,DiamondKg,TitanKg
Streetlifting,weighted-pull-up,Male,0,56,54,7.5,17.5,30,42.5,62.5
Streetlifting,weighted-pull-up,Male,56,60,58,10,17.5,30,45,65
Streetlifting,weighted-pull-up,Male,60,67.5,64,10,17.5,32.5,47.5,70
Streetlifting,weighted-pull-up,Male,67.5,75,71,10,20,35,50,75
Streetlifting,weighted-pull-up,Male,75,82.5,79,10,22.5,37.5,52.5,80
Streetlifting,weighted-pull-up,Male,82.5,90,86,12.5,22.5,40,57.5,85
Streetlifting,weighted-pull-up,Male,90,100,95,12.5,25,42.5,60,90
Streetlifting,weighted-pull-up,Male,100,110,105,12.5,25,45,65,97.5
Streetlifting,weighted-pull-up,Male,110,open,118,15,27.5,47.5,70,105
Streetlifting,weighted-pull-up,Female,0,48,46,0,5,10,22.5,37.5
Streetlifting,weighted-pull-up,Female,48,52,50,0,5,12.5,22.5,37.5
Streetlifting,weighted-pull-up,Female,52,56,54,0,5,12.5,25,40
Streetlifting,weighted-pull-up,Female,56,60,58,0,5,12.5,25,42.5
Streetlifting,weighted-pull-up,Female,60,67.5,64,0,5,12.5,27.5,45
Streetlifting,weighted-pull-up,Female,67.5,open,74,0,5,15,30,50
Streetlifting,weighted-dip,Male,0,56,54,12.5,25,42.5,62.5,92.5
Streetlifting,weighted-dip,Male,56,60,58,12.5,27.5,45,65,97.5
Streetlifting,weighted-dip,Male,60,67.5,64,15,27.5,47.5,70,102.5
Streetlifting,weighted-dip,Male,67.5,75,71,15,30,50,75,110
Streetlifting,weighted-dip,Male,75,82.5,79,15,32.5,52.5,80,117.5
Streetlifting,weighted-dip,Male,82.5,90,86,17.5,35,57.5,85,125
Streetlifting,weighted-dip,Male,90,100,95,17.5,37.5,60,90,132.5
Streetlifting,weighted-dip,Male,100,110,105,20,37.5,65,97.5,142.5
Streetlifting,weighted-dip,Male,110,open,118,20,42.5,70,105,152.5
Streetlifting,weighted-dip,Female,0,48,46,0,7.5,20,35,55
Streetlifting,weighted-dip,Female,48,52,50,0,10,20,37.5,60
Streetlifting,weighted-dip,Female,52,56,54,0,10,22.5,37.5,62.5
Streetlifting,weighted-dip,Female,56,60,58,0,10,22.5,40,65
Streetlifting,weighted-dip,Female,60,67.5,64,0,10,25,42.5,70
Streetlifting,weighted-dip,Female,67.5,open,74,0,12.5,27.5,47.5,75
Streetlifting,weighted-muscle-up,Male,0,56,54,0,5,12.5,25,42.5
Streetlifting,weighted-muscle-up,Male,56,60,58,0,5,12.5,25,42.5
Streetlifting,weighted-muscle-up,Male,60,67.5,64,0,5,12.5,25,42.5
Streetlifting,weighted-muscle-up,Male,67.5,75,71,0,5,15,27.5,45
Streetlifting,weighted-muscle-up,Male,75,82.5,79,0,7.5,17.5,27.5,50
Streetlifting,weighted-muscle-up,Male,82.5,90,86,0,7.5,17.5,32.5,52.5
Streetlifting,weighted-muscle-up,Male,90,100,95,0,7.5,20,35,55
Streetlifting,weighted-muscle-up,Male,100,110,105,0,7.5,20,37.5,60
Streetlifting,weighted-muscle-up,Male,110,open,118,0,10,22.5,40,67.5
Streetlifting,weighted-muscle-up,Female,0,48,46,0,2.5,5,12.5,22.5
Streetlifting,weighted-muscle-up,Female,48,52,50,0,2.5,5,12.5,22.5
Streetlifting,weighted-muscle-up,Female,52,56,54,0,2.5,5,12.5,22.5
Streetlifting,weighted-muscle-up,Female,56,60,58,0,2.5,5,12.5,25
Streetlifting,weighted-muscle-up,Female,60,67.5,64,0,2.5,5,12.5,25
Streetlifting,weighted-muscle-up,Female,67.5,open,74,0,2.5,5,15,30
Powerlifting,bench-press,Male,0,59,56,32.5,52.5,75,105,135
Powerlifting,bench-press,Male,59,66,63,35,55,82.5,112.5,147.5
Powerlifting,bench-press,Male,66,74,70,37.5,60,87.5,120,157.5
Powerlifting,bench-press,Male,74,83,79,40,65,95,130,170
Powerlifting,bench-press,Male,83,93,88,42.5,70,102.5,140,182.5
Powerlifting,bench-press,Male,93,105,99,47.5,75,110,150,197.5
Powerlifting,bench-press,Male,105,120,113,50,82.5,120,165,215
Powerlifting,bench-press,Male,120,open,132,55,90,132.5,182.5,237.5
Powerlifting,bench-press,Female,0,47,45,17.5,30,45,62.5,82.5
Powerlifting,bench-press,Female,47,52,50,17.5,30,50,67.5,90
Powerlifting,bench-press,Female,52,57,55,20,32.5,52.5,70,95
Powerlifting,bench-press,Female,57,63,60,20,35,55,75,100
Powerlifting,bench-press,Female,63,69,66,22.5,37.5,57.5,80,107.5
Powerlifting,bench-press,Female,69,76,73,22.5,40,62.5,85,112.5
Powerlifting,bench-press,Female,76,84,80,25,42.5,67.5,90,120
Powerlifting,bench-press,Female,84,open,92,27.5,45,72.5,100,132.5
Powerlifting,squat,Male,0,59,56,47.5,80,120,160,207.5
Powerlifting,squat,Male,59,66,63,52.5,87.5,130,172.5,225
Powerlifting,squat,Male,66,74,70,55,92.5,137.5,185,240
Powerlifting,squat,Male,74,83,79,60,100,150,200,260
Powerlifting,squat,Male,83,93,88,65,107.5,160,215,280
Powerlifting,squat,Male,93,105,99,70,115,172.5,232.5,300
Powerlifting,squat,Male,105,120,113,75,125,190,252.5,327.5
Powerlifting,squat,Male,120,open,132,85,140,210,280,362.5
Powerlifting,squat,Female,0,47,45,25,45,70,100,132.5
Powerlifting,squat,Female,47,52,50,27.5,50,75,107.5,142.5
Powerlifting,squat,Female,52,57,55,27.5,52.5,80,112.5,150
Powerlifting,squat,Female,57,63,60,30,55,85,120,160
Powerlifting,squat,Female,63,69,66,32.5,57.5,90,127.5,170
Powerlifting,squat,Female,69,76,73,35,62.5,97.5,137.5,182.5
Powerlifting,squat,Female,76,84,80,35,67.5,102.5,145,192.5
Powerlifting,squat,Female,84,open,92,40,72.5,112.5,157.5,210
Powerlifting,deadlift,Male,0,59,56,65,95,145,192.5,247.5
Powerlifting,deadlift,Male,59,66,63,70,102.5,155,207.5,267.5
Powerlifting,deadlift,Male,66,74,70,75,110,167.5,222.5,287.5
Powerlifting,deadlift,Male,74,83,79,80,120,180,240,310
Powerlifting,deadlift,Male,83,93,88,85,127.5,192.5,257.5,332.5
Powerlifting,deadlift,Male,93,105,99,92.5,140,207.5,277.5,360
Powerlifting,deadlift,Male,105,120,113,100,152.5,227.5,302.5,390
Powerlifting,deadlift,Male,120,open,132,112.5,167.5,252.5,335,432.5
Powerlifting,deadlift,Female,0,47,45,37.5,62.5,90,127.5,162.5
Powerlifting,deadlift,Female,47,52,50,40,67.5,97.5,137.5,172.5
Powerlifting,deadlift,Female,52,57,55,42.5,70,105,147.5,185
Powerlifting,deadlift,Female,57,63,60,45,75,110,155,195
Powerlifting,deadlift,Female,63,69,66,47.5,80,117.5,165,207.5
Powerlifting,deadlift,Female,69,76,73,50,85,125,175,222.5
Powerlifting,deadlift,Female,76,84,80,55,90,132.5,187.5,235
Powerlifting,deadlift,Female,84,open,92,60,100,145,205,257.5
Strongman,log-lift,Male,0,80,76,37.5,55,80,107.5,145
Strongman,log-lift,Male,80,90,85,40,60,85,115,155
Strongman,log-lift,Male,90,105,98,45,65,92.5,125,170
Strongman,log-lift,Male,105,open,116,50,72.5,105,140,190
Strongman,log-lift,Female,0,64,60,17.5,27.5,40,60,87.5
Strongman,log-lift,Female,64,73,69,20,30,45,65,95
Strongman,log-lift,Female,73,82,78,22.5,32.5,47.5,70,102.5
Strongman,log-lift,Female,82,open,93,25,37.5,55,80,115
Strongman,axle-press,Male,0,80,76,37.5,60,82.5,112.5,150
Strongman,axle-press,Male,80,90,85,40,65,90,120,160
Strongman,axle-press,Male,90,105,98,45,72.5,97.5,132.5,175
Strongman,axle-press,Male,105,open,116,50,80,110,147.5,195
Strongman,axle-press,Female,0,64,60,17.5,30,45,65,92.5
Strongman,axle-press,Female,64,73,69,20,32.5,50,70,100
Strongman,axle-press,Female,73,82,78,22.5,35,55,75,107.5
Strongman,axle-press,Female,82,open,93,25,40,60,85,122.5
Strongman,farmer-carry-20m,Male,0,80,76,47.5,82.5,120,167.5,222.5
Strongman,farmer-carry-20m,Male,80,90,85,50,90,130,180,240
Strongman,farmer-carry-20m,Male,90,105,98,55,97.5,142.5,197.5,262.5
Strongman,farmer-carry-20m,Male,105,open,116,60,110,160,220,295
Strongman,farmer-carry-20m,Female,0,64,60,22.5,45,72.5,110,145
Strongman,farmer-carry-20m,Female,64,73,69,25,50,80,120,160
Strongman,farmer-carry-20m,Female,73,82,78,27.5,55,87.5,130,172.5
Strongman,farmer-carry-20m,Female,82,open,93,30,60,97.5,145,195
Strongman,atlas-stones,Male,0,80,76,47.5,77.5,120,160,225
Strongman,atlas-stones,Male,80,90,85,50,85,127.5,172.5,240
Strongman,atlas-stones,Male,90,105,98,55,90,140,187.5,262.5
Strongman,atlas-stones,Male,105,open,116,62.5,102.5,157.5,210,295
Strongman,atlas-stones,Female,0,64,60,22.5,37.5,60,90,135
Strongman,atlas-stones,Female,64,73,69,25,42.5,67.5,97.5,147.5
Strongman,atlas-stones,Female,73,82,78,27.5,45,70,105,160
Strongman,atlas-stones,Female,82,open,93,30,52.5,82.5,120,177.5
Strongman,super-yoke-20m,Male,0,80,76,85,147.5,227.5,335,455
Strongman,super-yoke-20m,Male,80,90,85,90,162.5,247.5,360,492.5
Strongman,super-yoke-20m,Male,90,105,98,100,175,270,395,537.5
Strongman,super-yoke-20m,Male,105,open,116,107.5,197.5,305,440,605
Strongman,super-yoke-20m,Female,0,64,60,40,80,137.5,220,297.5
Strongman,super-yoke-20m,Female,64,73,69,45,90,152.5,240,327.5
Strongman,super-yoke-20m,Female,73,82,78,50,100,165,260,352.5
Strongman,super-yoke-20m,Female,82,open,93,55,107.5,185,290,400
```

### A.3 Running and cycling thresholds (20 groups; 100 records)

Maximum allowed times in seconds. No bodyweight category. Display times as mm:ss or h:mm:ss as appropriate.

```csv
sport,eventId,division,BronzeMaxSec,SilverMaxSec,GoldMaxSec,DiamondMaxSec,TitanMaxSec
Running,run-5k,Male,2100,1800,1500,1200,960
Running,run-5k,Female,2280,1980,1680,1380,1140
Running,run-10k,Male,4500,3720,3060,2520,2040
Running,run-10k,Female,4800,4020,3360,2760,2280
Running,run-half-marathon,Male,10200,8700,7200,6000,4800
Running,run-half-marathon,Female,10800,9300,7800,6600,5400
Running,run-marathon,Male,21600,18600,15600,12900,10500
Running,run-marathon,Female,22800,19800,16800,14100,11400
Cycling,cycle-10k,Male,1920,1560,1320,1080,900
Cycling,cycle-10k,Female,2100,1740,1440,1200,1020
Cycling,cycle-20k,Male,3900,3300,2760,2280,1920
Cycling,cycle-20k,Female,4320,3600,3000,2520,2100
Cycling,cycle-40k,Male,7800,6600,5400,4500,3720
Cycling,cycle-40k,Female,8700,7320,6000,5100,4200
Cycling,cycle-100k,Male,21600,18000,15000,12600,10500
Cycling,cycle-100k,Female,23400,19800,16500,14100,11700
Cycling,cycle-60k,Male,12420,10380,8580,7200,6000
Cycling,cycle-60k,Female,13620,11460,9480,8100,6720
Cycling,cycle-80k,Male,16980,14220,11820,9900,8220
Cycling,cycle-80k,Female,18480,15660,13020,11100,9180
```

### A.4 Data verification

Expected totals: five sports, 11 strength events, 10 cardio events, 21 events total; 133 strength category groups, 20 cardio groups; 765 distinct tier threshold records. Each group contains all five thresholds, ordered monotonically in the correct direction. The bodyweight category data and all threshold values are provisional. A future sport-specific review must establish event protocols before a real competitive launch.

---

## APPENDIX B — COMPLETE ACHIEVEMENT CATALOGUE (180 ENTRIES)

All original achievement IDs and names are retained; conditions are translated into English. `Secret = Yes` means the locked user-facing name and requirement must be concealed. Do not display this catalogue as a long table in the actual app: implement the gallery and rule engine described in section 9. Conditions with ambiguities remain configurable; their source wording is not silently replaced.


### B.1 Consistency (18)

| ID | Achievement | Requirement | Secret |
|---:|---|---|---|
| 1 | First Step | Complete 1 workout. | No |
| 2 | Getting Started | Complete 3 workouts. | No |
| 3 | High Five | Complete 5 workouts. | No |
| 4 | Double Digits | Complete 10 workouts. | No |
| 5 | Building Habits | Complete 25 workouts. | No |
| 6 | Half Century | Complete 50 workouts. | No |
| 7 | Centurion | Complete 100 workouts. | No |
| 8 | Unstoppable | Complete 250 workouts. | No |
| 9 | The Machine | Complete 500 workouts. | No |
| 10 | Weekly Warrior | Meet your weekly goal for the first time. | No |
| 11 | On Track | Meet your weekly goal for 4 consecutive weeks. | No |
| 12 | Consistency King | Meet your weekly goal for 12 consecutive weeks. | No |
| 13 | One Year Strong | Record workouts in 12 different months. | No |
| 14 | Welcome Back | Return to training after a 14-day break. | Yes |
| 15 | Early Bird | Train before 7:00 a.m. | No |
| 16 | Night Owl | Train after 10:00 p.m. | No |
| 17 | Weekend Warrior | Train on Saturday and Sunday of the same weekend. | No |
| 18 | Perfect Month | Meet every weekly goal in a month. | No |

### B.2 Journal & Mindset (18)

| ID | Achievement | Requirement | Secret |
|---:|---|---|---|
| 19 | Dear Diary | Write your first reflection. | No |
| 20 | How Was It? | Rate your satisfaction after a workout. | No |
| 21 | First Thoughts | Write 3 reflections. | No |
| 22 | Finding My Voice | Write 5 reflections. | No |
| 23 | Open Book | Write 10 reflections. | No |
| 24 | Self Discovery | Write 25 reflections. | No |
| 25 | Storyteller | Write 50 reflections. | No |
| 26 | My Journey | Write 100 reflections. | No |
| 27 | Mood Tracker | Record how you felt in 5 workouts. | No |
| 28 | Mindful Athlete | Record how you felt in 20 workouts. | No |
| 29 | Full Reflection | Complete a session with both a note and satisfaction rating. | No |
| 30 | Thoughtful Week | Write reflections on 5 different days in one week. | No |
| 31 | Looking Back | Review a reflection that is more than 30 days old. | Yes |
| 32 | Know Yourself | Complete 25 workouts with both a note and satisfaction rating. | No |
| 33 | Mood Swing | Record two consecutive workouts with different satisfaction ratings. | No |
| 34 | The Honest Athlete | Record your satisfaction in 10 workouts. | No |
| 35 | Turning the Page | Write a reflection after a 30-day break. | Yes |
| 36 | My First Chapter | Reach 30 days since your first entry, with at least 5 reflections. | No |

### B.3 Strength (18)

| ID | Achievement | Requirement | Secret |
|---:|---|---|---|
| 37 | Iron Beginner | Record your first strength session. | No |
| 38 | Iron Habit | Complete 10 strength sessions. | No |
| 39 | Iron Veteran | Complete 50 strength sessions. | No |
| 40 | First Lift | Record your first weighted set. | No |
| 41 | Personal Best | Achieve your first strength personal record. | No |
| 42 | Record Hunter | Achieve 5 personal records. | No |
| 43 | PR Collector | Achieve 20 personal records. | No |
| 44 | Getting Stronger | Improve your load record in an exercise by 2.5 kg. | No |
| 45 | Level Up | Improve your load record in an exercise by 5 kg. | No |
| 46 | All-Round Strength | Achieve records in 5 different exercises. | No |
| 47 | Bench Day | Complete a session containing bench press. | No |
| 48 | Squat Club | Complete 10 sessions containing squats. | No |
| 49 | Atlas Rising | Record your first Atlas Stones lift. | Yes |
| 50 | The Yoke | Complete your first Super Yoke session. | Yes |
| 51 | One More Rep | Beat your personal repetition record. | No |
| 52 | Volume Hunter | Beat your total session volume record. | No |
| 53 | Leg Day Survivor | Complete 25 leg training sessions. | No |
| 54 | The Big Three | Record bench press, squat and deadlift in the same session. | Yes |

### B.4 Calisthenics & Streetlifting (18)

| ID | Achievement | Requirement | Secret |
|---:|---|---|---|
| 55 | Gravity Fighter | Record your first calisthenics session. | No |
| 56 | First Pull | Complete your first assisted or unassisted pull-up. | No |
| 57 | Pull-up Club | Record your first unassisted pull-up. | No |
| 58 | Pull-up Addict | Complete 25 sessions containing pull-ups. | No |
| 59 | Dip Beginner | Record your first session containing dips. | No |
| 60 | Dip Machine | Complete 25 sessions containing dips. | No |
| 61 | Ring Master | Complete 10 sessions using rings. | No |
| 62 | Against Gravity | Record your first held front lever. | No |
| 63 | Muscle-up Club | Record your first muscle-up. | No |
| 64 | Weighted Warrior | Record your first weighted pull-up. | No |
| 65 | Heavy Dips | Record your first weighted dips. | No |
| 66 | Flying Weight | Record your first weighted muscle-up. | Yes |
| 67 | Streetlifting Rookie | Complete 10 streetlifting sessions. | No |
| 68 | Triple Threat | Record pull-ups, dips and muscle-ups in one session. | Yes |
| 69 | Hanging Around | Accumulate 60 seconds of dead hang in one session. | No |
| 70 | Push-up Party | Complete 100 push-ups in one session. | No |
| 71 | Balance Master | Hold a handstand for 30 seconds. | No |
| 72 | Gravity Doesn't Exist | Complete 10 muscle-ups in one session. | Yes |

### B.5 Running & Endurance (18)

| ID | Achievement | Requirement | Secret |
|---:|---|---|---|
| 73 | Let's Move | Record your first cardio session. | No |
| 74 | Born to Run | Record your first run. | No |
| 75 | First Kilometer | Complete a 1 km run. | No |
| 76 | Finding My Pace | Complete a 3 km run. | No |
| 77 | 5K Runner | Complete a 5 km run. | No |
| 78 | 10K Runner | Complete a 10 km run. | No |
| 79 | Half Marathoner | Complete a half marathon. | No |
| 80 | Marathon Finisher | Complete a marathon. | No |
| 81 | Running Habit | Record 10 runs. | No |
| 82 | Running Veteran | Record 50 runs. | No |
| 83 | Faster Than Yesterday | Improve your best 5 km time. | No |
| 84 | Pace Setter | Improve your best 1 km time. | No |
| 85 | First Milestone | Accumulate 20 km of running. | No |
| 86 | 50K Club | Accumulate 50 km of running. | No |
| 87 | Speed Demon | Run 1 km in under 5 minutes. | No |
| 88 | Long Distance Love | Accumulate 100 km of running. | No |
| 89 | Endurance Machine | Complete a 90-minute cardio session. | No |
| 90 | The Long Journey | Accumulate 1,000 km of running. | Yes |

### B.6 Cycling (18)

| ID | Achievement | Requirement | Secret |
|---:|---|---|---|
| 91 | First Ride | Record your first bicycle ride. | No |
| 92 | Easy Rider | Complete 5 km in one ride. | No |
| 93 | Two Wheels | Complete 10 km in one ride. | No |
| 94 | Road Explorer | Complete 20 km in one ride. | No |
| 95 | Long Ride | Complete 40 km in one ride. | No |
| 96 | Distance Hunter | Complete 60 km in one ride. | No |
| 97 | Road Warrior | Complete 80 km in one ride. | No |
| 98 | Century Rider | Complete 100 km in one ride. | No |
| 99 | Cycling Rookie | Record 5 rides. | No |
| 100 | Cycling Regular | Record 20 rides. | No |
| 101 | 100K Club | Accumulate 100 km of cycling. | No |
| 102 | 500K Club | Accumulate 500 km of cycling. | No |
| 103 | 1000K Club | Accumulate 1,000 km of cycling. | No |
| 104 | Route Explorer | Complete 5 different GPS routes. | Yes |
| 105 | Sunrise Rider | Complete a ride before 8:00 a.m. | No |
| 106 | Climbing Machine | Accumulate 1,000 metres of elevation gain in one ride. | No |
| 107 | Endless Road | Accumulate 2,500 km of cycling. | No |
| 108 | Legendary Cyclist | Complete a 200 km ride. | Yes |

### B.7 Explorer & Multisport (18)

| ID | Achievement | Requirement | Secret |
|---:|---|---|---|
| 109 | Curious Athlete | Record 2 different sports disciplines. | No |
| 110 | Multisport Rookie | Record 3 different sports disciplines. | No |
| 111 | Sport Explorer | Record 5 different sports disciplines. | No |
| 112 | Versatile Athlete | Record 7 different sports disciplines. | No |
| 113 | Master of Sports | Record 10 different sports disciplines. | No |
| 114 | Best of Both Worlds | Practise strength and cardio during the same week. | No |
| 115 | Run & Ride | Practise running and cycling during the same week. | No |
| 116 | Fresh Air | Complete your first outdoor activity. | No |
| 117 | Indoor Warrior | Complete your first indoor session. | No |
| 118 | Something New | Record an exercise you have never done before. | No |
| 119 | Exercise Explorer | Record 10 different exercises. | No |
| 120 | Exercise Collector | Record 25 different exercises. | No |
| 121 | Variety Week | Practise 3 disciplines during the same week. | No |
| 122 | The Adventurer | Practise 5 different disciplines during one month. | Yes |
| 123 | New Horizons | Complete GPS activities in 3 different cities. | No |
| 124 | Around the Clock | Train in the morning, afternoon and evening in different sessions. | No |
| 125 | Hybrid Athlete | Record strength, running and cycling in the same month. | No |
| 126 | Jack of All Trades | Complete 50 workouts in at least 5 disciplines, with a minimum of 5 workouts per discipline. | Yes |

### B.8 Community (36)

| ID | Achievement | Requirement | Secret |
|---:|---|---|---|
| 127 | Hello World | Complete your profile. | No |
| 128 | First Connection | Follow your first user. | No |
| 129 | Someone's Watching | Gain your first follower. | No |
| 130 | My First Post | Create your first post. | No |
| 131 | Picture Perfect | Publish your first photograph. | No |
| 132 | Lights, Camera, Action | Publish your first video. | No |
| 133 | Share the Journey | Share a journal reflection. | No |
| 134 | Repost Rookie | Make your first repost. | No |
| 135 | Join the Conversation | Write your first comment. | No |
| 136 | First Reply | Receive your first comment. | No |
| 137 | Getting Noticed | Receive 10 cumulative likes. | No |
| 138 | Workout Shared | Share your first workout. | No |
| 139 | Content Creator | Create 10 posts. | No |
| 140 | Growing Community | Gain 25 followers. | No |
| 141 | First Fan | Receive your first like. | No |
| 142 | Friendly Competition | Complete a challenge with a friend. | No |
| 143 | Rising Creator | Receive 100 cumulative likes. | No |
| 144 | Social Butterfly | Comment on posts by 20 different users. | Yes |
| 145 | Small Circle | Gain 5 followers. | No |
| 146 | First Ten | Gain 10 followers. | No |
| 147 | Fifty Strong | Gain 50 followers. | No |
| 148 | Century Club | Gain 100 followers. | No |
| 149 | Community Icon | Gain 250 followers. | Yes |
| 150 | Loved Content | Receive 25 cumulative likes. | No |
| 151 | Fan Favorite | Receive 50 cumulative likes. | No |
| 152 | Like Magnet | Receive 250 cumulative likes. | No |
| 153 | Viral Spark | Receive 500 cumulative likes. | No |
| 154 | Crowd Favorite | Receive 1,000 cumulative likes. | Yes |
| 155 | Camera Rolling | Publish 3 videos. | No |
| 156 | Five Clips | Publish 5 videos. | No |
| 157 | Video Creator | Publish 10 videos. | No |
| 158 | Video Veteran | Publish 25 videos. | No |
| 159 | Replay Worthy | Receive 100 views on one video. | No |
| 160 | Breakout Clip | Receive 1,000 views on one video. | Yes |
| 161 | Worth Sharing | Have another user repost your publication. | No |
| 162 | Spread the Word | Receive 10 reposts by other users across your publications. | Yes |

### B.9 Rankeds & Challenges (18)

| ID | Achievement | Requirement | Secret |
|---:|---|---|---|
| 163 | Enter the Arena | Participate in Rankeds for the first time. | No |
| 164 | First Mark | Record your first competitive mark. | No |
| 165 | The Beginning | Reach Initiate in an exercise. | No |
| 166 | Bronze Warrior | Reach Bronze in an exercise. | No |
| 167 | Silver Warrior | Reach Silver in an exercise. | No |
| 168 | Golden Athlete | Reach Gold in an exercise. | No |
| 169 | Diamond Elite | Reach Diamond in an exercise. | No |
| 170 | Titan of the Arena | Reach Titan in an exercise. | Yes |
| 171 | First Promotion | Achieve your first rank promotion. | No |
| 172 | Top Ten | Reach the top 10 in a leaderboard for your category. | Yes |
| 173 | Friendly Rivalry | Participate in a challenge with friends. | No |
| 174 | Challenge Accepted | Complete your first challenge. | No |
| 175 | Challenger | Complete 5 challenges. | No |
| 176 | Community Approved | Have a mark approved by the community. | Yes |
| 177 | Double Ranked | Reach Gold or higher in 2 different exercises. | No |
| 178 | All-Round Competitor | Have competitive marks in 5 different exercises. | No |
| 179 | Triple Diamond | Reach Diamond or higher in 3 different exercises. | Yes |
| 180 | Legend of the Arena | Have marks approved by the community in 5 different exercises. | Yes |

Catalogue verification: 180 unique IDs, nine categories, 24 secret achievements.

---

## APPENDIX C — RESEARCH REFERENCES AND DECISIONS TO KEEP CONFIGURABLE

Use the following as inspiration for product patterns, not as instructions to duplicate their user interfaces. Market research informs design proposals; the feature requirements and data above remain the source of truth.
- X Following timeline: reverse-chronological followed-account feed — https://help.x.com/en/resources/recommender-systems/for-you-home-timeline-recommendations
- TikTok recommendation discovery and user controls — https://newsroom.tiktok.com/how-tiktok-recommends-videos-for-you?lang=en
- TikTok explanations for video recommendations — https://newsroom.tiktok.com/learn-why-a-video-is-recommended-for-you?lang=en&lv=true
- Strava activity and map visibility — https://support.strava.com/en-us/articles/15401698-what-privacy-settings-should-i-consider-for-my-strava-activities
- Hevy training log, routines and rest timers — https://www.hevyapp.com/features/track-workouts/
- Hevy exercise library — https://www.hevyapp.com/features/exercise-library/
- Discord channels, roles and community structure — https://support.discord.com/hc/en-us/articles/33023827550359-Discord-Server-Setup-Guide
- ACSM 2027 fitness trends: wearable technology and mobile exercise apps are prominent — https://acsm.org/2027-fitness-trends/

Open sporting/product decisions: official threshold calibration and weight categories; competition eligibility/age/divisions; exact technique standards, Atlas Stones height, carry course/time cap, GPS course rules, tie policy, normalisation across weights, multi-event scoring, reviewer eligibility/quorum/appeal, treatment of revoked records and achievement edge cases, moderation policy, subscription limits, production integrations and legal/privacy review. Implement configurable or labelled demo choices, not invented official regulations. The supplied standalone competition document contains no text or images; the competition workbook is the source for exact numbers and its notes. All other feature and achievement documents are represented above.

**End of DYTHOS master brief. Build the application, not a document viewer.**
