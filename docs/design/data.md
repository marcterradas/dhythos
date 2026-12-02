# Data architecture and demo content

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

Implement meaningful transitions, e.g. FOLLOW_REQUESTED/ACCEPTED/REMOVED; POST_CREATED/EDITED/DELETED/VISIBILITY_CHANGED; POST_LIKED/UNLIKED; VIDEO_VOTED; BOOKMARK_TOGGLED; ROUTINE_IMPORTED/EDITED; PLAN_UPDATED; WORKOUT_STARTED/SET_UPDATED/SET_COMPLETED/WORKOUT_SAVED/EDITED/DELETED; ACTIVITY_IMPORTED; GOAL_UPDATED; MARK_SUBMITTED/REVIEW_RECORDED/MARK_APPROVED/MARK_REJECTED/MARK_WITHDRAWN; DUEL_INVITED/ACCEPTED/FINALISED; CHALLENGE_JOINED/PROGRESS_RECALCULATED/COMPLETED; AWARD_EARNED; MESSAGE_SENT; COMMUNITY_CREATED; PERMISSION_CHANGED. Only saved/committed valid events trigger lasting counters. On WORKOUT_SAVED: validate and persist one record → update exercise history/PRs → derive period stats/goal/challenge progress → evaluate achievements → identify eligible competitive candidates (do not submit automatically) → expose optional share. On MARK_APPROVED: update official selection, board, top-three ranks, rank achievement, notification, promotion if true. On FOLLOW_ACCEPTED: feed/allowed access updates. On visibility/block change invalidate cached accessible content. On source edit/delete re-evaluate affected derived stats and mark eligibility. Avoid hidden automatic public side effects. Keep event handlers pure/testable where possible.

### 16.3 Persistence, security and performance

Local demo: versioned JSON state, persist small metadata, avoid storing large video as base64 in localStorage; use supported blob storage or clearly labelled temporary media preview. Handle quota/storage denied with warning, keep current session usable, offer demo export/reset. No passwords/payment data. Production needs authenticated API, database constraints, access controls, upload scanning, moderation tools, audit, secure media/CDN, reliable backups, device integrations, GPS validation, race condition protection, rate limiting, consent and deletion. Separate production roadmap from implemented features. Efficient render: lazy load media, one video playback, paginate feed/boards, memoise derived charts, responsive images, debounce search, stable list keys, avoid huge DOM for 765 threshold rows or 180 badges if not visible, preserve scroll, use skeletons and predictable loading. Test refresh with active timer and draft. If environment supports offline mode, label pending synchronisation and prevent duplicates; otherwise local demo only. Never state that real backend, moderation, payments or multi-user sync works unless actually provided.

## 17. DEMONSTRATION CONTENT — make it look like a real populated app

Create coherent fictional adult athletes with unique avatars, sports and plausible records. Suggested fixtures (verify every rank against Appendix A before display; example profiles are fictional): Maya Torres (@maya.moves), Streetlifting and Running; Alex Reed (@alexstrength), Powerlifting; Sofia Chen (@sofia.run), Running; Liam Brooks (@liamrides), Cycling; Elena Novak (@elena.strong), Strongman; Noah Silva (@noah.hybrid), hybrid training; Priya Patel (@priyatrains), beginning strength and walking; Daniel Costa (@danielcalis), Calisthenics. Current demo user may be “Alex Morgan” or another fictional name; do not use actual user's personal information. Include at least 8–12 athlete profiles, 20–30 distinct mixed-media feed posts, 12–20 Explore video records with distinct visual assets and some actual playable clips if possible, 12 routine templates across sports, 20–30 historical completed workouts across multiple months with exact sets, several cardio activities with synthetic routes, 5 goals, all 180 badge definitions, several legitimate earned/progress states, multiple official/pending/rejected marks, leaderboards across events/divisions, 3–5 duels in different states, 6–8 challenges, 5 conversations, 2 group chats, 3 communities, 10–15 notification fixtures. These numbers are suggested seed coverage, not artificial claims of real community size. If assets limited, prioritise quality and coherent data over fake quantity.

Seed meaningful examples with exact linkage: demo user Male 84 kg with +55 kg Gold official Weighted Pull-up and a new +57.5 kg eligible personal PR pending video review; two other official event ranks with actual corresponding values; one planned Monday routine, previous completed version with comparable sets; one private reflection; one public shared workout summary; one running 5 km exact-distance synthetic GPS activity; one manually entered 5 km ineligible for Rankeds; one active challenge nearing completion; one earned secret badge; one hidden locked; one private athlete with pending follow request; one deleted post referenced by bookmark; one private shared item in chat which becomes inaccessible after visibility change. This allows all critical transitions to be demonstrated. Store a consistent clock or relative fixture dates so active challenges remain meaningful; mark demo date handling clearly. No fabricated real people, testimonials or real GPS addresses. Use English authentic short captions (e.g. “First clean +35. Finally.”, “Easy miles before work.”, “Technique session today.”) rather than generic filler paragraphs. Use actual images/illustrations and not rows of identical placeholder blocks.

