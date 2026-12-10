# lib3d - 3D pipeline (three.js + headless Chromium)

Setup (once): `cd lib3d && npm i three@0.160.0` (Playwright + Chromium must be available).

Each video folder has `script.txt`, `video.py` (DUR/TURN/REVEAL/PAYOFF + `sfx(G)`) and `scene3d.js` (`DUR`, `build(WD)`, `SHOTS`).

- `python3 ../../lib/tts.py am_michael 1.15` (in the video folder) -> `vo.wav`, `words.json`
- previews: `node lib3d/render.js videos/vN 3 1.0 5.0 ...` -> `prev3d/`
- full video: `OUT=out WORKERS=3 ./lib3d/make3d.sh videos/vN "N - Title"`
