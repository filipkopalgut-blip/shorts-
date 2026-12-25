# Autopilot: daily Shorts production for "You See, History"

## CURRENT RULES (owner, 2026-12-25) - these win over everything older below
- **2 Shorts a day, every day. Shorts only, no long videos.** Slots 19:00 and 22:00 Europe/Bratislava (US audience). No music, voice + sound effects only.
- **Better quality than before.** Use the new engine `lib_s2/` (read `lib_s2/README.md`; example `videos/v32`). `lib3d/` is the old look.
- Format: "What if you..." scenarios with real, checked science or facts; sources and simplifications go in the description.
- The scheduled task runs daily at 10:13 Europe/Bratislava and makes **only what is missing** for that day's two slots (max 2 videos). If 2 or more finished videos already wait for the owner's approval, make nothing new.
- **Show every new video to the owner first; schedule or publish only after they approve it.**
- **Metricool free plan = 20 published posts a month, reset on the 1st.** At 2 a day that lasts about 10 days. Over the limit posts fail with "You have reached your Metricool account limit" (11.12 and 21.12). Count this month's published posts before scheduling and tell the owner in time.


**NEWEST RULE 2026-12-11 23:00 (owner): only 2 Shorts a day, at 19:00 and 22:00 Europe/Bratislava** (US audience; many closely spaced posts got 2-6 views each). Videos have NO background music (voice + sfx only).
(Superseded: 7/day 16:00-22:00 rule from earlier on 2026-12-11.)
**Also 2026-12-11: no new videos are scheduled until the owner approves the new-quality style (v24 London Bridge test, ricksclips-style stage pipeline); show each new video to the owner first.**

**FORMAT SWITCH 2026-12-16 (goal check, 15k missed with ~6,050 views): new batches are "What if you..." hypothetical scenario videos (present day, second person, our own stories/look/characters, no copying of other creators). No history format for new batches. Owner approval of the style is still required before scheduling.**

Earlier (2026-12-10): keep the channel publishing Shorts daily (was 6/day),
create new videos automatically when the queue runs low, upload them via Metricool,
analyse which videos perform best and keep improving visuals, physics, voice and stories.
Reply to the owner in Slovak; narration/titles/descriptions in English.

## Each run

1. **Queue check.** Metricool `getScheduledPosts` (blogId `8747019`, tz `Europe/Bratislava`)
   for the next 4 days. Slots per day (since 2026-12-11 23:00): 19:00 and 22:00 only (2/day).
   Make only what is missing for today's two slots.
2. **Analytics.** Metricool `getAnalyticsDataByMetrics` for YouTube: views, watch time,
   average view %, likes, subs per video. Append a short dated entry to `ANALYTICS.md`:
   top / bottom videos and what to copy or avoid (topic, hook, look, length, voice).
3. **Pick the missing stories (max 2 a day).** True, verifiable, not in `used_stories.md`. Bias toward
   the themes/hook styles that performed best in `ANALYTICS.md`; try 1 new genre per batch
   (modern/trending stories, science, animals, money, engineering, travel...).
4. **Make each video** (since v32 with `lib_s2/README.md`; the `lib3d` commands below are the old pipeline):
   - Rick's Clips spec: "What if you..." hook in the first 3 s, "You see" pivot,
     payoff on the last word, 55-66 s, 190-245 words, one-word captions.
   - Voice (user: "exactly the voice we want", the v15 Bitcoin video): `python3 ../../lib/tts.py "am_liam:0.65+am_fenrir:0.35" 1.15`
     (no `energy` pass). Keep this voice; do not imitate other creators.
   - Rich detailed colourful scenes, characters close-up; check preview montages
     (`node lib3d/render.js videos/vN 3 t1 t2 ...`) for blocking/facing before full render.
   - `OUT=out WORKERS=3 ./lib3d/make3d.sh videos/vN "N - Title"`.
   - QA: LUFS about -14, peak -2 to -4 dB, brightness 130-170, saturation 95-130.
     Fix by re-encoding from `frames/` with ffmpeg `eq` if needed (darkening raises measured
     saturation, so pair gamma ~0.8 with saturation ~0.72). Keep every mp4 under 95 MB (GitHub limit 100 MB):
     use `-crf 21 -maxrate 11M -bufsize 22M`. For washed-out white scenes use
     `curves=all='0/0 0.5/0.38 1/0.78',eq=saturation=1.4` (v19); for low saturation alone `eq=saturation=1.3` (v21).
   - Add title/description/sources/hashtags to `YOUTUBE_DESCRIPTIONS.md`, story to `used_stories.md`.
5. **Publish.** `git add -f out/*.mp4`, commit, push to `main`. Repo is public, so verify
   `https://raw.githubusercontent.com/filipkopalgut-blip/shorts-/main/out/<urlencoded>` returns 200,
   then `createScheduledPost` into the next free slots: youtube, type `short`, privacy public,
   madeForKids false, isAiGeneratedContent false, text = description + hashtags.
   If the repo is private again, do not publish; tell the owner.
6. Report to the owner in Slovak: what was made, when it posts, what analytics showed.

## Improve over time (owner wants BIG, clearly visible differences)
Every batch must ship at least one **big, visible upgrade** (not a tweak), take the next one from
the roadmap below, log it in `ANALYTICS.md`, and send the owner a before/after frame comparison
(same kind of shot, old video vs new) with a one-line explanation in Slovak.

Done so far: v15-17 face v2 + rim light; v18+ depth of field (`export const FX = {dof:true,...}` in scene3d.js) + captions v2 (pop-in, yellow keywords from `hl.txt`, numbers auto).

Roadmap (in order, reorder if analytics suggest otherwise):
1. Characters: real faces with expressions (mouth moves with narration, blinking, eyebrows), hands, better clothes.
2. Lighting: soft shadows, rim light, volumetric god-rays, fog, sky gradients, golden hour / neon night looks.
3. Materials: PBR textures (wood, brick, metal, fabric), reflections, procedural detail, grass/foliage.
4. Camera: smooth dolly / orbit / push-in moves, depth-of-field, motion blur, whip-pan transitions.
5. Physics/animation: walk cycles, secondary motion (hair, cloth), particles (dust, sparks, water, smoke), crowds.
6. Sound: background music bed with ducking, richer SFX layers, impact hits on reveals.
7. Text/graphics: animated keyword pop-ups, maps with animated routes, counters, icons.
8. Story: stronger hooks, faster cuts in the first 3 s, cliffhanger before "You see".
Raise the bar every time: each new batch must look better than the previous one side by side.

## Goal and format switch (owner, 2026-12-10)
Target: **15,000 views in total on the channel's Shorts by Wednesday 16 Dec 2026** (evening).
Track progress toward it in every `ANALYTICS.md` entry.
If the target is missed, switch the format completely from the next batch on: no history;
either modern/present-day true stories, or hypothetical "What if you..." scenario videos
(the genre Rick's Clips works in; use our own stories, look and characters, do not copy theirs).
Pick between them from analytics (modern videos 13/14 vs history) and tell the owner which one and why.
