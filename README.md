# Shorts Studio

Local, reproducible pipeline for 60-second animated history shorts: flat 2D white bean-head characters in painted, lit worlds, a voiceover, one-word captions, music and SFX. Everything renders offline with Python, cairo and ffmpeg. No paid APIs.

## Setup (once per machine)
```bash
./setup.sh
```
This installs the Python packages, makes sure ffmpeg is present and downloads the Kokoro TTS voice model into `models/`.

## Make one video
1. `mkdir videos/vN` and write `videos/vN/script.txt`: one sentence group per line, about 220 words.
2. Voice: `cd videos/vN && python3 ../../lib/tts.py am_michael 1.25`. This prints the duration and words per second. Change the speed (about 1.2–1.3) until you get **about 3.7 wps and 55–62 s**. It writes `vo.wav` and `words.json`, which holds the word timings used for the cuts.
3. Write `videos/vN/video.py`. Copy the structure from `videos/v2`–`v5`:
   - `DUR` (end of voice + 0.6 s), plus `TURN`, `REVEAL` and `PAYOFF` times (they drive the music)
   - scenes: dicts of `bg(ctx,t)`, `mid(ctx,t)`, `p_bg`, `anchor`, `grade`, `bloom`
   - `SHOTS = [(SCENE, t0, (cx,cy,zoom), (cx,cy,zoom), dof)]`, with a new framing about every 2 s, each starting on a word time from `words.json`
   - `TRANS = {shot_index: 'dissolve'|'whipL'|'whipU'}` and `SHAKES = [(t, amp, decay)]`
   - `sfx(G)` for sound effects (the helpers are in `lib/audio_engine.py`)
4. Preview: `cd videos/vN && PYTHONPATH=../../lib python3 ../../lib/engine.py preview 0.5 3 6 ...`, then `python3 ../../lib/montage.py m1.png`. Look at `m1.png` and fix anything that is off-screen, overlapping, black, or hidden behind the caption (the caption sits at 70% of the frame height).
5. Render: from the repo root, `OUT=out ./lib/make.sh videos/vN "N - Title"`. It prints LUFS, LRA, true peak, brightness and saturation.

## Quality spec
- 55–66 s, 200–245 words, about 3.7 words/s, speech starting at 0.0 s
- A true story: one person does one strange physical act, and the hidden reason is revealed at the end
- Structure: hook in the first 3 s → mockery → "You see," stakes → escalation → turn → a second "You see," reveal → **the last word is the payoff**, then a 0.6 s hold. No call to action.
- A new framing every about 2 s, 5–13 lit settings, light arc **day → sunset → night**
- Loudness about -14 LUFS, LRA ≤ 3, true peak about -2 dBTP or lower
- Brightness 130–170 and saturation 95–130. If a render falls outside, adjust the scene `grade` gain and `sat`.
- Titles: "The [Object] That [Verb] [Thing]" or "Why [Group] [Past verb] [Odd Object]"
- Never reuse a story from `used_stories.md`. Add each new one there.
- Check the facts. Put sources and any simplification in the description.

## Outputs per video
- `out/N - Title.mp4`
- Append the title, 3 backup titles, the description (English, with sources and hashtags) to `YOUTUBE_DESCRIPTIONS.md`
- Add the story to `used_stories.md`
- Commit everything except the mp4. Upload the mp4 as a GitHub release asset (tag `video-N`) so it can be downloaded from a phone.
