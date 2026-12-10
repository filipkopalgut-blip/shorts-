# Autopilot: daily Shorts production for "You See, History"

The owner asked for this (2026-12-10): keep the channel publishing **4 Shorts a day**,
create new videos automatically when the queue runs low, upload them via Metricool,
analyse which videos perform best and keep improving visuals, physics, voice and stories.
Reply to the owner in Slovak; narration/titles/descriptions in English.

## Each run

1. **Queue check.** Metricool `getScheduledPosts` (blogId `8747019`, tz `Europe/Bratislava`)
   for the next 4 days. Slots per day: 10:00, 13:00, 16:00, 19:00.
   If 8 or more posts are still pending, skip production (only do step 2) and stop.
2. **Analytics.** Metricool `getAnalyticsDataByMetrics` for YouTube: views, watch time,
   average view %, likes, subs per video. Append a short dated entry to `ANALYTICS.md`:
   top / bottom videos and what to copy or avoid (topic, hook, look, length, voice).
3. **Pick 4 new stories.** True, verifiable, not in `used_stories.md`. Bias toward
   the themes/hook styles that performed best in `ANALYTICS.md`; try 1 new genre per batch
   (modern/trending stories, science, animals, money, engineering, travel...).
4. **Make each video** (3D pipeline, see `lib3d/README.md`):
   - Rick's Clips spec: "What if you..." hook in the first 3 s, "You see" pivot,
     payoff on the last word, 55-66 s, 190-245 words, one-word captions.
   - Voice: `python3 ../../lib/tts.py "am_liam:0.65+am_fenrir:0.35" 1.15`.
   - Rich detailed colourful scenes, characters close-up; check preview montages
     (`node lib3d/render.js videos/vN 3 t1 t2 ...`) for blocking/facing before full render.
   - `OUT=out WORKERS=3 ./lib3d/make3d.sh videos/vN "N - Title"`.
   - QA: LUFS about -14, peak -2 to -4 dB, brightness 130-170, saturation 95-130.
     Fix by re-encoding from `frames/` with ffmpeg `eq` if needed.
   - Add title/description/sources/hashtags to `YOUTUBE_DESCRIPTIONS.md`, story to `used_stories.md`.
5. **Publish.** `git add -f out/*.mp4`, commit, push to `main`. Repo is public, so verify
   `https://raw.githubusercontent.com/filipkopalgut-blip/shorts-/main/out/<urlencoded>` returns 200,
   then `createScheduledPost` into the next free slots: youtube, type `short`, privacy public,
   madeForKids false, isAiGeneratedContent false, text = description + hashtags.
   If the repo is private again, do not publish; tell the owner.
6. Report to the owner in Slovak: what was made, when it posts, what analytics showed.

## Improve over time
Each batch must try at least one concrete improvement (new lib3d helper, better
lighting/materials, smoother animation/physics, better SFX/music, sharper hook) and
note it in `ANALYTICS.md` so its effect can be measured.
