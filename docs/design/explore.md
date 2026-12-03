# Explore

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

> **Deferred (MVP, Dec 2026):** not built. Marks are derived automatically from Journal entries that have a video attached; no submission or review queue. Users report fake videos from the feed. See TASKS.md › Later.

Provide a dedicated Explore → Validation queue accessible via a compact labelled entry, not mixed into default video voting. Intro microcopy: “Review a performance against the event rules.” Filter event, division, queue status and eligible reviews. Queue cards show athlete (subject to visibility), event, submitted result, category, submission date, video poster, current review state. Review detail: video controls with replay/seek, exact event protocol/rule version, declared bodyweight category/date, evidence requirements, contextual information and actions Approve / Reject / Unable to assess / Report. Require a reason on rejection or report. No public popularity counter deciding validity. Prevent duplicate/self/conflicted votes. A single demo vote should update vote state, not be represented as community approval unless a separate labelled simulated moderation outcome is used. Reviewer eligibility, number of reviews, acceptance thresholds, disputes and appeals are open product rules. Demonstrate the state machine with an explicit demo reviewer/moderator switch; don't invent a final official quorum. A mark requiring video must not become official before approval. Keep evidence access restricted and respect deletion/reporting rules. If event protocols are not ready, show “Rules pending” and allow private practice only, or an explicitly simulated review flow.

### 5.6 Explore acceptance checks

- Direct vertical video navigation works; returning restores clip position; only one video plays.
- Switching sorts/filters changes actual displayed data; vote and like remain distinct.
- Saving a tutorial bookmarks it; saving its routine creates a usable Journal template.
- Following a creator changes Home's authorised feed; private follow remains pending.
- Validation queue is reachable, separated from entertainment and Home; self/duplicate review prevented.
- Search result privacy is enforced by shared access rules; no-result/error states are usable.

