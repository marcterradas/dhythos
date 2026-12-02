# QA and acceptance

## 18. QA, ACCEPTANCE AND DELIVERY CONTRACT

### 18.1 Screen coverage checklist

Build Home desktop/mobile, post detail/comments/media, Explore Discover video, Browse sections, topic/search/results, routine detail, review queue/detail, Journal Log/calendar/day, workout start sheet, live set editor, exercise picker/detail, completion/satisfaction, completed workout three charts, Saved routine editor and weekly planner, Progress exercise/period filters and goal form, cardio recording/demo summary, Rankeds overview/event standards/calculator/board/mark submission/status/duels/promotion, challenges hub/detail/create, Profile own/other/private/edit/composer/achievement grid/detail/stats/leaderboard/saved, Chat list/conversation/group creation, community detail/channels/membership, Notifications, Settings/Privacy, onboarding/demo reset. Include empty/loading/error/permission states for each primary flow. Don't stop at mockups or static cards.

### 18.2 End-to-end test scenarios (execute within available environment)

| Test | User action sequence | Expected outcome |
|---|---|---|
| Social discovery | Explore clip → Follow creator → Home | Eligible posts appear in chronological following feed; no unauthorised content |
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

Check first viewport at desktop and mobile: Home has large media, no walls of text; Explore has immersive video, not grid-only; Journal makes set entry the focal point; Rankeds uses distinctive emblems and precise labels; Profile reads as sporting identity; Chat feels like messaging. Remove redundant explanatory text, oversized boxes, repeated headers, unnecessary badge labels and duplicate metrics. Keep design tokens consistent. Inspect all main routes, mobile navigation, scroll, keyboard, modal close, media playback, buttons and state transitions. Every visible CTA does something relevant or is disabled with explanation. No fake data claims, nonfunctional placeholders presented as working, arbitrary rank thresholds, fake engagement counts or live-service promises. Fix errors found before delivery. Do not dump this specification onto UI; use it to create concise interfaces.

### 18.4 Deliverables and implementation report

Deliver a runnable/interactive application in the available design environment. Use the actual logo and appendices. Provide a short implementation report: implemented, simulated, pending backend, missing media/integration, sporting rules still requiring approval, assumptions, tests executed and known failures. If possible expose a demo walkthrough or optional guide in settings (not an intrusive Home overlay). Include clear local reset and optional export. Provide reusable components/design tokens and data models if code available. The final response should show the application, not only a textual description. Do not stop because a production backend is unavailable; deliver the best transparent interactive prototype.

**Final creative standard:** DYTHOS must feel like the place where athletes build their sporting identity. Visually memorable, socially engaging, genuinely useful for training, fair in competition, and respectful of the user's control. The Home timeline is visual and compact; Explore is immersive; Journal is efficient; Rankeds makes achievement meaningful. Every primary area connects through actual data and interactions. Own Your Journey.

