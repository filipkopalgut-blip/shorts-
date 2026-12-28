# s2: the video engine since v32 (25 Dec 2026)

three.js 0.187 in headless Chromium, Poly Haven textures/models/skies (CC0), our own 2D vector characters with live
expressions standing in the 3D set, depth of field + bloom + whip blur, captions and counters drawn over the frame. No music.

1. `videos/vN/script.txt`, TTS (locked voice), then `hl.txt` (yellow words).
2. `videos/vN/scene.js`: sets + `SHOTS` = `[first words of the shot, set, (t,u,d)=>{pose, camera, return fx}]`. Start from v34 (imports the shared tools from `kit.js`). About 30 shots a minute.
3. `bash lib_s2/setup.sh videos/vN` fills `/home/user/work/s2` (assets ~400 MB, not in git). Add new Poly Haven names to `fetch.py`.
4. Look first: `cd /home/user/work/s2 && bash sheet.sh ".2 .8" 0,1,2,3` gives `/tmp/sheet_a.jpg` and `sheet_b.jpg` (fractions separated by SPACES, shot numbers by commas).
5. `node render.cjs full 3` (never more than 3 browsers: a fourth runs out of 16 GB memory and gives black frames; resumable; delete `frames/` for a new video).
6. `videos/vN/video.py` (sound effects), then `bash lib_s2/finish.sh videos/vN out/<name>.mp4`.

Characters live in `char.js` (`LOOK`: hero, ivan, oleg, diver, pj, eng, eng2, tech; expressions `F`; props spade, book, bag, torch, sandwich; pose extras `puff`, `band`, `frost`, `nomask`, `nohelm`).
Glowing rock: keep the base colour dark and let `hot()` glow, otherwise lava turns pink.
Set `fire:0` in the fx of flesh/mouth sets, otherwise pink is shifted to orange.
Two videos at once: `WORK=/home/user/work/sNN bash lib_s2/setup.sh videos/vNN`; the 3-browser limit counts ALL running renders and previews.
Keep heads above the caption (it sits at 70% of the height). `metal_plate` renders brown: use the painted `steel()` from v34 for clean metal.
After a render run `python3 lib_s2/check.py <frames dir>` (no output = no black frames).
Since v35 `props.js` has ready-made outdoor props: `car`, `house` (`.win` = window light), `fence`, `cloud`, `rain`, `bolt`, `pines`, `balloonChair`, `sign`-ready boxes and tubes. v35 = weather, forest, lake; v36 = backyard, evening street, sky above a city, cockpit.
New in `char.js`: looks you, roy, larry, cop, cop2, pilot, pilot2, bear; pose extras `burn`, `soot`, `nobrow`, `xray`, `nohat`, `noshoe`; props rifle, rod, branch, can, cup, mic, book with own text (`bt`).
`obj.visible` must be a real boolean: write `!!(...)`, because `0 && ...` gives 0 and the object stays visible.
Shot phrases match their FIRST place in the script, so use a time in seconds when a phrase repeats.
