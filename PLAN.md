# Seedfall remastered: working plan

New artifact, separate from "Seedfall" (top-down) and "Seedfall first person" (both stay as they are).
Aim: between a AAA game and a cosy indie. Slow, warm, painterly. No facets, no boxed HUD, no hard squares.
Kept: the ecosystem (sim.js, species.js, describe.js, test.js). Everything you see, hear and touch is rebuilt.

Stages
1. core.js (shared light, air, noise, materials), sky.js (sun cycle, clouds, ringed planet, stars), post.js (HDR, bloom, sun shafts, film curve)
2. flora.js: 34 species from curved stems and painted leaf cards, soft normals, light through leaves
3. land.js: sand, stones, soil, moss, grass carpet, water, rocks, dry-stone walls, footprints
4. home.js: the lander camp and the hand planter
5. life.js: dust, pollen, rain, blown sand
6. audio.js: generative music, wind, rain, footsteps, planting notes
7. ui: title, quiet HUD, seed shelf with real plant portraits, map as a real view from above, field notes, rest mode, photo mode
8. feel: walking, tools, discovery moments. 9. performance, phone, tests, new artifact
Status is at the bottom.

## Status
Stages 1-9 built. Uploaded files: index.html, style.css, three.min.js, THREE-LICENSE, species, describe, sim, layers, core, sky, post, flora, land, home, life, audio, main (.js).
Dev only: greenhouse.html (every plant), field.html (land), world24.js (grown test world), test.js (`node test.js 1`).
Next ideas: more small discoveries, hills and canyons, a real phone and GPU pass.

Plants stand at their own saved points (sim.js: sx, sy, nestle, stand). Patches are a loose scatter (main.js: deal, spots, sow). Three shapes per species (flora.js: SHAPES, warp).

Places to come: a mangrove coast, on the west shore of the big lake at about latitude 17, longitude -113. Keep that spot free.
