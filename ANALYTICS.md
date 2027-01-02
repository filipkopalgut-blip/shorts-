# Channel analytics log

## 2026-12-10
- Baseline: first 6 videos 0-50 views (Big Ben at night 1.2k). Videos 7-14 scheduled 10-12 Dec, 7 published 18:34 (youtube.com/shorts/RzMwz3HBToY).
- Schedule changed to 4/day (10/13/16/19).

## 2026-12-10 22:20 (autopilot run)
- Metricool YouTube views/subscribers still 0: data lags 1-2 days (videos 7-9 went live today).
- Queue: Fri 11.12 has 6 posts, Sat 12.12 has 2 (16, 17) + 4 coming (18-21, rendering).
- Owner raised the target to 6 Shorts/day from 11 Dec.
- Upgrade this batch (v18-21): depth of field + captions v2 (pop-in, yellow keywords); renderer 3x faster (browser per worker).
- Goal check: 15,000 views by Wed 16 Dec. No data yet.

## 2026-12-11 08:25 (user screenshot of the channel, YouTube app)
| Video | Published | Views |
|---|---|---|
| Penny That Keeps Big Ben on Time | 9.12 20:19 | 1,300 |
| Captain Cook Hid Sauerkraut | 10.12 17:34 | 1,200 |
| Admiral Shot a Block of Ice | 10.12 17:54 | 1,200 |
| Student Kept a Bear in His College Room | 10.12 | 947 |
| Bent Spring That Built Skyscrapers | 9.12 19:00 | 387 |
| Navy Painted Warships Like Zebras | 9.12 23:00 | 98 |
| Dutch Flooded Their Own Country | 9.12 23:00 | 9 |
| France Sent a Sheep Into the Sky | 9.12 23:00 | 3 |
| Hotel That Climbed Out of the Mud | 9.12 23:00 | 2 |
| Bitcoin pizzas (first 3D + new voice) | 11.12 08:00 | 2 (25 min old) |
Total about 5,150. Lessons: the 4 videos published within one minute at 23:00 flopped; space uploads
at least ~45-60 min apart. Winners are "Why a person did a strange thing" stories with a clear odd act.

## 2026-12-11 22:15 (autopilot run)
- **Metricool account limit reached.** Fri 21:00 Eiffel NM, 21:20 Chicken NM, 21:40 Emu NM and 22:00 Norton all ended with status ERROR "You have reached your Metricool account limit." Published tonight: 18:30 Onoda, 20:00 Wojtek, 20:20 London Bridge, 20:40 Hachiko NM.
- Still pending: Sat 16:00 Finland (464059105) - will probably fail the same way until the plan limit resets or is raised. Hachiko duplicate 464398505 is a private draft.
- Metricool YouTube analytics still lagging (views null/0), last known total ~5,150 views (owner screenshot 11.12 08:25).
- No production this run: AUTOPILOT rule says nothing new is scheduled until the owner approves the new style; v30/v31 (no music) are ready in out/.

## 2026-12-12 22:15 (autopilot run)
- Metricool limit OK again: Sat 19:00 Finland published (youtube.com/shorts/0cqzkchSFlo).
- Re-scheduled the no-music versions that failed on 11.12 (2/day rule, 19:00 + 22:00): Sun 13.12 19:00 Eiffel NM (465610546), Sun 22:00 Chicken NM (465610910), Mon 14.12 19:00 Emu NM (465610934). Mon 22:00 free.
- Norton (failed 11.12) not re-scheduled: no no-music version exists yet. v30/v31 (no music) ready, waiting for owner approval.
- Metricool YouTube analytics still empty (views null). Last known total ~5,150 (11.12 08:25).
- No new production: waiting for owner approval of the new style.

## 2026-12-13 22:15 (autopilot run)
- Published today: 19:00 Eiffel NM (youtube.com/shorts/N0BP8U-jJfY), 22:00 Chicken NM (youtube.com/shorts/yKvSZdG8a_w).
- Pending: only Mon 14.12 19:00 Emu NM (465610934). Mon 22:00, Tue 15.12 and Wed 16.12 are empty.
- Metricool YouTube daily metrics (YTEV01/02/03): 9.12 -> 1,394, 10.12 -> 3,935 in YTEV02 (looks like daily views); 11.-13.12 still null (lag). YTEV01 0/2/2/3 (likely subscribers gained).
  So at least ~5,300 views counted by 10.12; goal 15,000 by Wed 16.12 still far away.
- No new production/scheduling: waiting for owner approval of the new style (v30, v31 ready, no music; Norton needs a no-music version).

## 2026-12-14 22:15 (autopilot run)
- Published today: 19:00 Emu NM (youtube.com/shorts/daO-9kKOzfU). Queue is now EMPTY (Tue 15.12, Wed 16.12 nothing scheduled).
- Metricool YTEV02 (daily views): 9.12 1,394; 10.12 3,935; 11.12 591; 12.-14.12 null (lag). Counted so far ~5,920. Goal 15,000 by Wed 16.12 evening is very unlikely.
- No new production/scheduling: still waiting for owner approval of the new style (v30, v31 ready without music).

## 2026-12-15 22:15 (autopilot run)
- Nothing posted today; Metricool queue empty (no owner approval for new videos yet).
- Metricool YTEV02 daily views: 9.12 1,394; 10.12 3,935; 11.12 591; 12.12 120; 13.-15.12 null (lag). Counted ~6,040.
- Trend: daily views falling fast since 10.12 (3,935 -> 591 -> 120) despite many uploads on 11.12. Goal 15,000 by Wed 16.12 will be missed; tomorrow's 20:07 goal check should propose the format switch.

## 2026-12-16 20:07 GOAL CHECK (15,000 views by Wed 16.12)
- Metricool YTEV02 daily views: 9.12 1,394; 10.12 3,935; 11.12 591; 12.12 120; 13.12 8; 14.-16.12 null (lag).
- Total counted ~6,050 (owner screenshot 11.12 08:25 showed ~5,150). **Goal MISSED** (~40% of 15,000).
- Pattern: two good days (9.-10.12, Big Ben / sauerkraut / ice / bear ~1k each), then collapse after mass posting on 11.12 (up to 14 uploads/day) and the posting pause 15.-16.12.
- Per-video numbers for the modern videos (13 train for one girl, 14 AAirpass) are not available in Metricool, so the modern-vs-history comparison cannot be made from data.
- **Decision: switch to "What if you..." scenario videos** (hypothetical, present-day, second person, Rick's Clips genre with our own stories/look/characters). Reasons: the hook "What if you..." is already our strongest opener, the owner asked for the Rick's Clips style, and scenarios are not limited by verifiable-history research. New batches still need the owner's approval of the style before scheduling.

## 2026-12-16 22:15 (autopilot run)
- Queue empty, nothing posted today. Goal check at 20:07 logged above (missed, format switch to What-if scenarios). No production: waiting for owner approval of the new style.

## 2026-12-17 (owner screenshot, YouTube channel grid)
| Video | Published | Views |
|---|---|---|
| Emu War (NM) | 14.12 19:00 | 1,100 |
| Chicken (NM) | 13.12 22:00 | 1 |
| Eiffel (NM) | 13.12 19:00 | 1 |
| Finland reindeer | 12.12 19:00 | 8 |
| "Short 3 How it works" (not ours, dog design preview) | ? | 92 |
| Hachiko (NM) | 11.12 20:40 | 1 |
| London Bridge | 11.12 20:20 | 0 |
| Wojtek bear | 11.12 20:00 | 0 |
| Airplane / Pixels / Paperclip / Google / Pudding / Fighter jet / Bitcoin | 11.12 | 2-8 each |
| Bear in college / Admiral ice / Cook sauerkraut | 10.12 | 1,100-1,300 each |
Owner thinks YouTube marked the channel as AI. Evidence against a channel-wide block: Emu War (14.12) still got 1,100.
Most likely cause: the 11.12 mass upload (14 Shorts in one day, several 20 min apart) -> YouTube stopped showing most of those (0-8 views = almost no feed impressions); single, spaced uploads (Emu) can still take off.
Next: max 1 Short/day, same time; check YouTube Studio for restrictions and "shown in feed" per video.

## 17.12 long-form pilot published
- YouTube (You See, History): "What If You Found a Watch That Could Rewind One Minute?" 8:51, https://www.youtube.com/watch?v=Q1nraxHABEU (19:50, owner asked)
- TikTok @whatifstories46: 49 s teaser, https://www.tiktok.com/@whatifstories46/video/7720333140929023254 (18:55)
- YouTube Short v31 Dancing plague published 20:13 (owner asked): https://www.youtube.com/shorts/mIMz0XcBmHI
- Autopilot 17.12 22:13: queue empty after today (pilot 19:50, v31 Short 20:13, TikTok teaser 18:55 all published on owner request). Metricool daily views YTEV02: 12.12 120, 13.12 8, 14.12 943; 15.-17.12 not yet reported. Nothing new scheduled (owner approval rule).
- Autopilot 18.12 22:13: queue empty, nothing scheduled (owner approval rule; Pringles question to owner still open). YTEV02: 14.12 943, 15.12 216; 16.-18.12 not yet reported.
- Autopilot 19.12 22:13: queue empty, nothing scheduled (owner approval rule; Pringles question still open). YTEV02 unchanged: 14.12 943, 15.12 216; 16.-19.12 still not reported by Metricool.
- Autopilot 20.12 22:13: queue empty, nothing scheduled (owner approval rule; Pringles question still open). YTEV02: 14.12 943, 15.12 216, 16.12 n/a, 17.12 890 (day of pilot + v31); 18.-20.12 not reported yet.
- 21.12: owner approved v30 Pringles Short -> scheduled 21.12 19:00 (id 478155134).
- Autopilot 21.12 22:13: v30 Pringles FAILED at 19:00 with "You have reached your Metricool account limit" (same error as 11.12). YTEV02: 17.12 890, 18.12 9; 19.-21.12 not reported. Nothing new scheduled.
- Autopilot 22.12 22:13: queue empty; v30 still failed (account limit), not re-scheduled (waiting for owner). YTEV02: 17.12 890, 18.12 9, 19.12 246; 20.-22.12 not reported.
- Autopilot 23.12 22:13: queue empty; v30 still unposted (waiting for owner). YTEV02: 17.12 890, 18.12 9, 19.12 246, 20.12 3; 21.-23.12 not reported.
- Autopilot 24.12 22:13: queue empty; v30 still unposted (waiting for owner). YTEV02: 19.12 246, 20.12 3, 21.12 3; 22.-24.12 not reported.

## 25.12 new look, 2 Shorts a day
- 15k goal missed (~6,050 views by 16.12), so the format is now "What if you..." scenarios.
- v32 is the first video in the new s2 engine. Big upgrades: real PBR textures, models and skies (Poly Haven); our own hand-drawn style characters with 10+ expressions and moving arms; 30 shots instead of about 10; depth of field, glowing rock, whip cuts; counters (miles, °F, mph).
- v30 Pringles failed on 21.12 because the Metricool free plan (20 posts a month) was used up.

## 26.12 two new Shorts (v33 whale, v34 space), waiting for the owner's approval
- Metricool queue 25.-31.12 is empty; the free plan opens again on 1.1. v32 is also still waiting for approval. YTEV02: 18.12 9, 19.12 246, 20.12 3, 21.12 3, 22.12 3.
- Both are "What if you..." hooks that turn into a true, checkable story (2021 diver, 1966 NASA test) with a joke on the last word.
- Big upgrade: 35-40 shots per video, characters whose bodies change (swell, bandages, helmet, costumes), living creatures (whale, squid), bubbles, jets of air, boiling water, alarms.

- 27.12 daily run: nothing new made, three finished Shorts (v32, v33, v34) wait for the owner's approval. Metricool queue empty 26.12-5.1. YTEV02: 21.12 3, 22.12 3; later days not reported yet.
- 27.12: owner approved v32, v33 and v34. Scheduled in Metricool: v33 1.1. 19:00 (487959919), v34 1.1. 22:00 (487959973), v32 2.1. 19:00 (487960020). Next free slot: 2.1. 22:00. January count so far: 3 of 20.

## 28.12 two new Shorts (v35 lightning, v36 balloon chair), waiting for the owner's approval
- Metricool queue 28.-31.12 is empty (free plan opens again on 1.1.). v33, v34 and v32 stay scheduled for 1.1. and 2.1. YTEV02: 22.12 3, 25.12 0; other days not reported.
- Both open with "What if you..." and turn into one real person with a very odd story, like the old winners (Big Ben, Cook, Admiral).
- Big upgrade: whole outdoor places instead of single rooms (backyard, street, forest, lake, sky with a city below), weather (rain, thunderclouds, lightning), light changes inside a shot, cars, houses, an airliner, 42 separate balloons, burning hair, a skeleton flash and a bear.
- 29.12 daily run: nothing new made, two finished Shorts (v35, v36) wait for the owner's approval. Metricool: v33, v34 (1.1.) and v32 (2.1. 19:00) pending, next free slot 2.1. 22:00. YTEV02: 25.12 0, 26.12 2; other days not reported.
- 30.12 daily run: nothing new made, v35 and v36 still wait for the owner's approval (reminder already sent on 29.12). Metricool queue unchanged. YTEV02: 26.12 2; later days not reported.
- 31.12 daily run: nothing new made, v35 and v36 still wait for the owner's approval. Metricool queue unchanged (v33, v34 on 1.1., v32 on 2.1.). YTEV02: 26.12 2, 28.12 1.
- 1.1.2027 daily run: nothing new made, both slots today are filled (v33 19:00, v34 22:00, both pending). v35 and v36 still wait for the owner's approval; the 2.1. 22:00 slot is empty until then. YTEV02: 28.12 1; later days not reported.
- 2.1. daily run: v33 whale (youtube.com/shorts/_tx68d6BjwA) and v34 space (youtube.com/shorts/bvuImuIZBSw) PUBLISHED on 1.1.; v32 pending today 19:00. Nothing new made, v35 and v36 still wait for the owner's approval, so 22:00 today is empty. YTEV02: nothing reported after 28.12.
