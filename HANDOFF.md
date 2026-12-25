# HANDOFF: everything a new Claude session needs to run the "You See, History" Shorts channel

Written 2026-12-11 (Friday) ~10:00 Europe/Bratislava by the session that built the pipeline.
Read this first, then `AUTOPILOT.md` (daily routine), `lib3d/README.md` (3D pipeline),
`ANALYTICS.md` (what works), `YOUTUBE_DESCRIPTIONS.md`, `used_stories.md`.

## 0. NEWEST STATE (2026-12-25)
Owner: 2 Shorts a day (25.12 only one), Shorts only, better quality. The old "6 videos/day" scheduled task is deleted; a new one runs daily at 10:13 Bratislava. New engine: `lib_s2/`. Current rules: top of `AUTOPILOT.md`.
Metricool free plan allows 20 posts a month and December is used up until 1 January. v30 Pringles was never posted because of it.
v32 "hole through the Earth" is the first video in the new look and waits for the owner's approval.

## 1. The channel and the owner
- YouTube Shorts channel **"You See, History"** (@OddActsOfHistory, channel id UCSY414WpyuiDhhwxMUGB7jA).
- Owner speaks **Slovak**: always answer in Slovak. Narration, titles, captions and descriptions are **English**.
- Style target: like Rick's Clips (true story, "What if you..." hook in the first 3 s, "You see" pivots,
  55-66 s, 190-245 words, one-word captions, payoff on the very last word, saturated colourful 3D).
  Use our OWN characters, art and voice: never copy Rick's Clips' characters, look or narrator voice,
  and never clone a real person's voice.
- Voice (owner: "exactly the voice we want", from the v15 Bitcoin video):
  `cd videos/vN && python3 ../../lib/tts.py "am_liam:0.65+am_fenrir:0.35" 1.15` (no `energy` arg).
- Goal set by the owner: **15,000 total Shorts views by Wednesday 16 Dec 2026 evening**. If missed,
  switch format (modern true stories or hypothetical "What if you..." scenarios), see `AUTOPILOT.md`.
- Lessons so far: videos posted in the same minute flopped; keep posts >= 45-60 min apart.
  Winners are "Why a person did a strange thing" stories (Big Ben penny 1.3k, Cook sauerkraut 1.2k,
  Admiral ice 1.2k, student's bear 947). Channel total ~5,150 views on 11 Dec 08:25.

## 2. Publishing = Metricool (uploads to YouTube automatically)
- Metricool brand **blogId 8747019**, timezone **Europe/Bratislava**.
- Media must be a public URL: the mp4 is committed to this public repo (`git add -f out/<file>.mp4`,
  push to `main`), then `https://raw.githubusercontent.com/filipkopalgut-blip/shorts-/main/out/<url-encoded file name>`
  (check with `curl -r 0-100` -> 206/200). Keep each mp4 < 95 MB (GitHub hard limit 100 MB).
- `createScheduledPost` info: providers `[{"network":"youtube"}]`, autoPublish true, media [raw URL],
  publicationDate {dateTime, timezone "Europe/Bratislava"}, text = description block from
  `YOUTUBE_DESCRIPTIONS.md` (incl. hashtags), youtubeData {title, type "short", privacy "public",
  tags [...], madeForKids false, isAiGeneratedContent false}.
- `updateScheduledPost` needs id + uuid + full info; the media is then the Metricool static URL; the id changes.
- Analytics: `getAnalyticsDataByMetrics` with YTVP02/YTVP17/YTVP06; view numbers lag 1-2 days (null at first).
  The owner can send a screenshot of the YouTube app instead.

## 3. Schedule
**2026-12-11 23:00 (owner): 2 Shorts/day only, 19:00 and 22:00 Bratislava, no music.** Sat 12.12: 19:00 Finland (id 464629380); 22:00 free. The 7/day notes below are superseded.

**2026-12-11 16:10 update (owner):** 7 Shorts/day, only 16:00-22:00 (slots 16:00, 17:00, 18:00, 19:00, 20:00, 21:00, 22:00); never in the morning.
Saturday 12.12 was moved accordingly: 16:00 Finland reindeer (id 464059105), 17:00 Eiffel (464059118), 18:00 Headless chicken (464059133), 19:00 Emu War (464059150); free: 20:00, 21:00, 22:00.
London Bridge (old quality) is a Metricool DRAFT (id 463781448, Sat 08:00) and must not publish; the new-quality London Bridge waits for the owner's approval.
No new videos get scheduled until the owner approves the new-quality style.

**2026-12-11 17:55 update (owner):** music is annoying -> post videos WITHOUT music (voice + sfx only: `NOMUSIC=1 python3 ../../lib/audio_engine.py`, then the make3d mastering chain; old renders can be re-muxed with `-c:v copy`). Owner: the audience is American, evening (our time) posts get the most views.
Tonight (Fri 11.12): 18:30 Onoda, 20:00 Wojtek, 20:20 London Bridge v4 no music (id 464208050), 20:40 Hachiko NM (464208105), 21:00 Eiffel NM (464208181), 21:20 Chicken NM (464208242), 21:40 Emu NM (464208301), 22:00 Norton (464208315).
Saturday now has only 16:00 Finland (464059105); Eiffel/Chicken/Emu moved to tonight. Files `out/* NM.mp4` = no-music versions.

**2026-12-11 22:15: Metricool account limit reached** - Eiffel/Chicken/Emu/Norton failed (ERROR). Do not schedule more until the owner raises the plan or the limit resets; then re-schedule those four (NM files in out/).
**2026-12-12 22:15:** limit OK again. Re-scheduled: Sun 13.12 19:00 Eiffel NM (465610546), 22:00 Chicken NM (465610910), Mon 14.12 19:00 Emu NM (465610934). Norton needs a no-music version first.

### Older state (2026-12-11 ~10:00, before the evening-only rule)
Friday 11.12 (all in Metricool already):
| Time | Video | Status |
|---|---|---|
| 08:00 | 15 Bitcoin pizzas | published youtube.com/shorts/taWCvHatC6M |
| 08:20 | 18 Pepsi fighter jet | published youtube.com/shorts/y_5rfcOi_0I |
| 09:10 | 19 Pudding | published youtube.com/shorts/Pe9L2Ma_8F4 |
| 10:00 | 17 Google.com for $12 | scheduled |
| 10:50 | 16 Paperclip house | scheduled |
| 11:45 | 20 Million-dollar pixels | scheduled |
| 12:40 | 21 Ate an airplane | scheduled |
| 13:35 | 14 AAirpass lunch in London | scheduled |
| 14:30 | 11 Mailed a bank | scheduled |
| 15:45 | 12 Taxis of the Marne | scheduled |
| 17:00 | 13 Train for one girl | scheduled |
| 18:30 | 27 Onoda, 29 years | scheduled (id 463573401) |
| 20:00 | 29 Wojtek the bear | scheduled (id 463574249) |
| 21:30 | 22 Emperor Norton | scheduled (id 463597621) |

Saturday 12.12:
| Time | Video | Status |
|---|---|---|
| 08:00 | 24 London Bridge | scheduled (id 463630128) |
| 10:00 | 10 Finland reindeer | scheduled (id 463511067) |
| 11:30 | 23 Eiffel Tower sold twice | scheduled (id 463696237) |
| 13:00 | 25 Headless chicken Mike | scheduled (id 463777251) |
| 14:30 | 26 Emu War | scheduled (id 463810703) |
| 16:00 | 28 Hachiko | DUPLICATE turned into private draft (id 464398505), do not publish - Hachiko NM went out Fri 20:40 |
| 21.12 19:00 | 30 Inventor buried in chip can | FAILED: Metricool account limit (id 478155134), not re-scheduled yet |
| 17.12 20:13 | 31 Dancing plague 1518 | PUBLISHED (owner asked), https://www.youtube.com/shorts/mIMz0XcBmHI |

All scenes (`videos/v22`-`v31`: script.txt, scene3d.js, video.py, hl.txt) are committed and preview-checked.
Exact titles for `make3d.sh` (= file names in `out/`):
`23 - Why a Man Sold the Eiffel Tower Twice`, `24 - Why a Man Bought London Bridge`,
`25 - Why a Chicken Lived Without a Head`, `26 - Why Australia Lost a War Against Birds`,
`28 - Why a Dog Waited at a Station for 10 Years`, `30 - Why an Inventor Was Buried in a Chip Can`,
`31 - Why a Whole City Could Not Stop Dancing`.
If a session restarts, the renders must be started again (they live only in the container):
words.json/vo.wav are gitignored, so first redo TTS in each `videos/vN` with the voice command above
(the scene timings were written for those TTS runs; same text + same voice gives the same timings), then
`OUT=out WORKERS=3 ./lib3d/make3d.sh videos/vN "<title>"` one at a time (~20 min each on 4 CPUs),
delete `videos/vN/frames` afterwards (disk), commit + push the mp4, schedule it.
Always check Metricool `getScheduledPosts` first so nothing is posted twice.

## 4. Making new videos (summary, details in AUTOPILOT.md / lib3d/README.md)
1. `./setup.sh` once per new machine (Python deps, ffmpeg, Kokoro voice model from GitHub releases).
   Chromium + Playwright are pre-installed in Claude cloud containers.
2. Pick a true, verifiable story not in `used_stories.md`; write `videos/vN/script.txt` (190-245 words).
3. TTS with the voice above; aim for 55-62 s. Print word times:
   `python3 -c "import json;w=json.load(open('words.json'));print(' '.join(f\"{x['w']}@{x['s']:.1f}\" for x in w))"`
4. Write `scene3d.js` (three.js; exports DUR, FX, build(WD), SHOTS), `video.py` (DUR, TURN, REVEAL, PAYOFF, sfx), `hl.txt`
   (yellow caption words). Copy structure from `videos/v22`-`v31`.
5. Preview: `node lib3d/render.js videos/vN 2 t1 t2 ...` -> `videos/vN/prev3d/`, tile with ffmpeg and LOOK at it.
   Framing rules: camera 4-7 units from faces, never behind/inside a head; signs scale 0.3-0.6 in close-ups;
   text that overflows its sign -> smaller font; `WD.ease(t, t0, dur)` (not ease(x)).
6. Full build: `OUT=out WORKERS=3 ./lib3d/make3d.sh videos/vN "N - Title"` (TTS mix, render, captions, QA,
   automatic colour grade `lib3d/autograde.py` to brightness 135-168 / saturation 98-128, < 95 MB).
7. Descriptions -> `YOUTUBE_DESCRIPTIONS.md`, story -> `used_stories.md`, commit + push, schedule.

## 5. Scheduled tasks already running (claude.ai scheduled tasks)
- Daily 22:13: autopilot run following `AUTOPILOT.md` (now 7/day, evening slots 16:00-22:00, and nothing new scheduled until the owner approves the new style).
- 2026-12-16 20:07: check the 15k goal and decide the format.

## 6. Rules
- Never put secrets or the owner's personal data (e-mail etc.) in the repo or in public posts.
- Commit messages end with the attribution lines the session is given.
- Uploading videos to random file hosts was blocked: use this repo + Metricool only.
- youtube.com and huggingface.co are blocked by the cloud proxy.
- Real brands: show generic products (e.g. the chip can says "POTATO CRISPS", no logo).
