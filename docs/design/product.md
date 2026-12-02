# Product — vision, priorities, monetisation, open decisions

## 0. Working rules

If an unresolved choice does not prevent meaningful progress, choose a clearly labelled, reversible demo assumption. If the required service is not available, implement the visual and state transition locally and label it as simulated. Do not imply that actual GPS, user authentication, payments, remote media storage, moderation, or real multi-user communication is operational unless it is.

**Priority order:** (1) visual quality of Home and its social timeline; (2) immersive, useful Explore video experience; (3) a genuinely usable Journal; (4) credible, calculation-driven Rankeds; (5) athlete identity, achievements, social interactions and communities; (6) privacy, accessibility and consistency; (7) secondary settings and future integrations. Build every primary section, but do not bury the main experiences under extra features. Use shared data and reusable components. If working in stages, keep every completed stage intact, test it, and proceed to the next within the available environment; never leave only a homepage.

### Requirements hierarchy

- **Fixed product requirements:** Home is a reverse-chronological feed of followed accounts (no stories); a post has one format only, a shared activity Strava-style (title + text, summary on top, media below); unknown creators and video voting belong in Explore; post/story creation originates from Profile; workouts originate from Journal; competition is optional and determined by eligible marks, not app usage or MMR; strength competitions use division and bodyweight category, cardio uses division and distance; Diamond and Titan strength marks require video/community approval; cardio uses GPS without mandatory video; use the complete 180-achievement catalogue and the 765 provisional threshold records in the appendices.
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

Use X's following-feed pattern for a clean, chronological social timeline; TikTok's vertical short-form discovery and topic controls for Explore; Strava's activity summaries, sport context and route privacy; Hevy's previous-set context, editable routines, per-exercise rest timer and exercise history; Discord's community roles and channels; achievement collections and competitive-game tier identity for satisfying progression without matchmaking ratings. Do not reproduce any competitor's branding, interface verbatim or licensed content. These patterns solve different needs: staying connected, finding content, reducing logging friction, seeing progress and belonging to a group. Wearable compatibility and mobile training experiences are market-relevant priorities, not evidence that all users want the same features. Keep the product inclusive, efficient and controllable rather than optimising exclusively for session length.

### Core loops and useful return triggers

1. **Discovery → training:** useful video → related exercise → inspect routine → save editable template → schedule → record workout → see improvement.
2. **Social → belonging:** view followed athlete's post → comment → join a mutually relevant community.
3. **Training → progress:** open scheduled session → complete sets → save and reflect → compare previous performance → adjust personal goal.
4. **Competition → purpose:** record eligible mark → view potential rank → submit voluntarily → review if required → official promotion → optionally share.
5. **Challenge → consistency:** join appropriate challenge → progress from real logged activity → finish → earn a relevant badge → choose next goal.
6. **Creator → value:** publish tutorial or routine → another athlete saves it → creator sees genuine feedback → improve content.

Provide opportunities for each loop to end naturally. Do not pressure users to keep scrolling or exercise through pain, skip recovery, publicly share, compete or spend money. Give controls for notifications, recommendations, autoplay and privacy.

## 15. MONETISATION AND FUTURE PRODUCT EXTENSIONS

Business-plan reference: freemium; provisional premium price €6.99 monthly and €69.99 annually, configurable. Product design proposal: free core logging, history/basic analytics, social interaction, Explore, competition, basic achievements and messaging; premium could offer advanced long-range analytics, deeper comparisons, custom plans, extra wearable/reporting features, customisation and approved educational content. Do not gate official rank, verification fairness, leaderboard positions or ability to export/delete data behind payment. No paid win/XP/rank/approval. Subscription screen reached from Settings/profile, concise comparison, price and billing period, terms/cancel/restore state if actual service supports; demo labelled, no real charge. Avoid popups during active workout, dark patterns, fake discounts, countdowns or hidden recurring billing. No advertising by default in demo; if future sponsored content, label clearly, avoid sensitive targeting and protect Home's following-feed purpose. Integrations, AI coaching, coach/club tools and B2B are future architecture opportunities, not necessary to make prototype useful. Do not turn the app into a medical advice tool. Maintain core usefulness for free and private users.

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

