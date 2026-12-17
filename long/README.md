# Long-form channel (new channel, 16:9, ~10 min, dark cinematic "What if you..." stories)

- Render 16:9: `W=1920 H=1080 node lib3d/render.js long/<video> 1 t1 t2 ...` (previews), full: `W=1920 H=1080 node lib3d/render.js long/<video> 3`.
- Style tests: `long/style_test` (primitive characters), `long/style_test2` (rigged glTF characters + AnimationMixer, `build()` may be async).
- Characters: owner downloads from Mixamo (own Adobe account) and uploads to `long/assets/mixamo/` via GitHub web upload:
  - characters: FBX Binary, With Skin, T-pose; animations: FBX Binary, Without Skin, 30 fps, In Place for walk/run.
  - load with three's FBXLoader; retarget not needed if animations are downloaded for the same character.
- Upload of the finished video: > 100 MB, so use GitHub Releases (not raw) as the public URL for Metricool (not tested yet).
