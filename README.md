# Seedfall remastered

A slow first-person game about bringing a dead desert planet back to life with seeds. Open `index.html` in a browser; there is no build step.

- Rules: `sim.js` (climate, water, soil, digging), `species.js` (the desert's plants, goals), `biomes.js` (the other places and their plants), `describe.js` (plant advice). Test with `node test.js 1`.
- Picture: `core.js`, `sky.js`, `post.js`, `flora.js`, `jungle.js`, `alpine.js`, `land.js`, `home.js`, `life.js`. Sound: `audio.js`. Screens and controls: `main.js`, `style.css`.
- Pace: `TICKS` (steps per second) and `DAYLEN` (seconds per day) in `config.js`. Detail levels: `QUALITY` in `config.js`.

## Shared helpers, so the same thing isn't written twice

- `terrain.js`: `clamp`, `smooth`, `rng`. `sim.js`: `nearby(x, y, r, f)` visits the tiles around a point and stops when `f` returns true; `beside` averages the four neighbours.
- `core.js`: `crowd` makes many copies of one shape, `showCrowd` sends the ones in use to the graphics card.
- `main.js`: `every(job, ms)` is true when a slow job is due, `once(id, ...text)` shows a message the first time only, `present` puts a loaded planet on the screen, `replant` draws the plants again.
- Lists with one entry per layer (0 to 2) are read with `PLACES[l]`, never with the place `l` (0 to 5). Mixing them up once put invalid numbers in the hopper. `World.load` mends planets saved with that damage.

## Terrain, soil and visitors

- `terrain.js`: the landform (mesas, cliffs, wash, spires) as one formula, inside the plot and beyond. `World.base` holds it per fine cell; `fine`/`elev` are measured from it. `new World(seed, true)` is flat. Saves without `t` load flat, as they were.
- Digging lifts plants inside the ring into the hopper as organic matter (`World.lift`). `walkOn` wears paths, `buried`/`unearth` are the finds.
- `finds.js`: the buried finds.
- Drawing: only plants in view (`plants.view`), grass mostly ahead of you, monthly erosion split over three weeks. Digs are drawn at once. Weathering sets `world.shifted`, and then only the eighths of the land whose drawing would change by more than a centimetre are made again (`Ground.differs`).

## Rain, waking seeds and moss

- No animals: butterflies, birds, fireflies and their sounds are gone too.
- Rain is earned. `RAIN` in `species.js` sets the share of land, humidity and temperature that bring the first storm; until then plants live on dew (`DEW` in `sim.js`).
- Every seed is aboard, but sleeps until `ROOM` tiles suit it (`World.rouse`, `World.awake`). `waiting()` in `describe.js` says what is missing.
- `World.lichen` and `World.moss` spread with humidity (`World.creepers`). The ground, stone and bark shaders paint them; `moss.js` adds ferns, hanging plants and cushions.
- `main.js` is split up: `config.js` (numbers and buttons), `effects.js` (dust, seeds, clods), `studio.js` (plant portraits), `sowing.js` (where seeds go), `minimap.js`, `store.js` (safe saving), `pack.js` (makes the saves of places you are not in about a fifth of the size).
- A week runs in seven parts, one or two per frame (`World.step`). Plants grow in two of them, `grow` and `growOn`. `tick` runs a whole week for tests.

## Speed and comfort

- `index.html#debug` turns shader error checking on. It is off in play, because checking makes loading wait.
- Auto graphics remembers what it settled on (`prefs.found`), ignores start-up, and tries one step up after a minute of easy running. `prefs.fps` limits fast screens to about 60 pictures a second.
- `Ground.sortRocks` gives far boulders a simple shape. Portraits are collected later through a pixel buffer (`Studio.collect`). `MiniMap.paint` runs only when the land has changed.
- Grass blades are one mesh and their flowers another, one tuft in five (`Ground.turf` sets how many). Far plants use rounder shapes with fewer sides.
- `value(f, i, k)` and `sip(i, k)` take a plant's number: what each one needs is in flat tables at the top of `sim.js`.
- Screens are checked down to 360 x 640 upright and 667 x 375 on its side.

## Vines, tools and the map

- `World.climb`: four years of moss on a tree may become vines (`World.vine`: up to 40 is moss ageing, above it vines growing), mostly on giants (the chance goes with height squared), hardly ever on short trees. `Creepers.drape` hangs ropes between points on the limbs (`hold`), with a few leafy strands.
- Choosing the tool in hand closes its panel, then puts it away. `tool` is then `''`.
- Walls can't be built any more. Planets that have some keep them, and Remove takes them down. `Walls` only makes its stones for those.

## Playing it as an app

- With GitHub Pages on (Settings > Pages > branch `main`, folder `/ (root)`), the game is at https://arekmta.github.io/seedfall/ and can be added to a home screen.
- `manifest.json` holds the app's name and colours. The icon is drawn in `icon.svg`; the PNG sizes are made from it.

## Draw distance and the seed bank

- Past `QUALITY.far`, plants are drawn as pictures: `Plants.takePictures` photographs each species once at the start, `cardMaterial` lights the cards. Every plant on the map is drawn; only what is out of view is skipped.
- Ground and cliff detail thinner than a pixel (`mp` in the ground shader) is widened and faded, so it doesn't flicker as you turn.
- `notes.planted` counts what you have sown of each species. `World.share` is the part of the map where a seed would live.
- Patch shows one soft circle (`uDisc`). Each tile has places for crust, two ground plants, two shrubs and a tree (`PLACES`; `World.placeIn` picks one).

## The tutorial

- `guide.js` holds the lessons: ten to do one after the other, then a few `quiet` ones (grain, flatbread, the first tool) that wait for the land while the game goes on (`guide.on` is false then, `guide.going` is not). Each has its words for keys and touch, what glows, and when it is done. Edit `LESSONS` to change them and `ARRIVES` for when each part of the screen appears.
- It starts by itself on a player's first empty planet, resumes after a reload (`notes.lesson`), and can be replayed from the menu. `prefs.guided` means it was finished or skipped.
- `nudges()` in `main.js` gives the few later tips: a reminder after a while on one goal, and what to do when a kind you planted has died out.

## Water

- `World.swash` moves water between tiles with momentum. `flow` runs it each week with wear, springs, soaking and drying. The page also runs it between weeks (`runWater`), without wear, so dug channels fill as you watch.
- The river: `river()` finds the bed. Showers add to `surge` (this flood) and `table` (the water table). Springs feed the bed as the table fills, and `WEIR` is how high it stands. `steady` counts the steps it has run.
- Soil type: `clay` and `silty` are % of the fine earth and sand is the rest. `texture` gives the soil triangle name. `weather` settles the ground a little each step.
- Clay on open ground: once it has rained, bare earth heads for `pan` (up to `bio.pan` %, less where it is stony). Soil, shade and `gives.loosen` keep it down, and `seal` stops wild seeds taking in hard clay. Seeds you plant are not stopped, and the clay breakers live in any clay.
- `chip` lets the dig tool cut cliffs. They break into `RUBBLE` (stones, sand, hardly any clay), which mends clay when poured on it.
- `mend` brings planets saved under the older rules (no `cal` in the save) back to ground that can be worked.
- `clay` also builds up under standing water, faster with organic matter, and lets less through. Digging removes it. `seep` is damp spreading into the banks.
- Drowning: `WADING` in `biomes.js` says how deep a plant can stand for good (`deep`, metres) and how many steps it lasts in deeper water (`hold`). `World.soak` is each plant's time under water as a share of that. It falls three times as fast on dry ground, and from 1 the plant withers. `World.flood` is how deep water usually stands on a tile. It is a need like any other (`needs.flood`), so advice and wild seeds follow it. The seed scan leaves it out of the things to fix: `World.under` ground is grey, like a cliff.
- Winter: a biome with `winter` gets that many °C colder from November to March (`World.winter`, 0 to 1, and `World.chill`). `temp` stays what the land would be in the growing season, so needs, scans, goals and year-round `snow` never see the cold. `rime` is the snow of this winter. Anything shown to the player goes through `World.today`.
- Winter coats: `winter.js` makes a second, snowy model from any plant's finished shape: pillows on the leaves, ridges on the wood, twigs where leaves drop (`drop` in `FLORA`). Each piece has its own threshold (`aSnow`), so plants whiten gradually. Distant plants blend to a second set of pictures.
- Seasons: `bio.swing` is how far a year swings from its average. `World.temp` is the average, and it is what plants, snow and soil reckon with. `World.seasonal` is added wherever today’s temperature is shown (`today`).
- Wind-bent plants: `World.low` is how much cold and wind a plant has grown up in, averaged over its growth, so height never goes down. `stoop` turns it into height; `flora.js` also leans the plant.
- Red lichen: where `uCold` is set, `mossy()` in `core.js` recolours moss, and `COLD` in `moss.js` swaps the creepers.
- Tracks: `tracks.js` keeps your last 420 steps and draws those nearby into a small repeating map (`uTrack`). `pressed()` turns that into a depth, and the ground, the blanket and `Drift` all use it. `Drift` is a fine sheet of snow around you that replaces the blanket there. Tracks aren’t saved.
- Snow blanket: `quilt.js` lays one smooth surface over the low plants in winter. `World.pack` is how deep the snow is (1 on an ordinary day). It is worked out again in slices when plants or land change. Plants under it sink out of sight in the shader, and far ones are skipped.
- Drainage: soil wetter than `FULL` drains away below, and open ground loses `DRAIN` of standing water a week. Hollows deeper than 0.8 m and the riverbed keep theirs.
- `Ground.pools` works out the surface, `ripple` eases it into place, `current` paints the flow, and `beyond` carries the river outside the plot.

## Plants

- `species.js` has 19 kinds from the desert and `biomes.js` 13 from the crater and 14 from the highland. `s.lives` lists every place a kind can grow (see `ALSO`). All are in `SPECIES`; `World.kinds` lists the ones that belong where you are. Saves name their kinds, and `HEIRS` says what the retired ones became.
- Every kind in `flora.js` has six forms (`SHAPES`). Anything about a plant's build comes from `g.of(...)` (one value per form) or `g.dice(a, b)`. Roll the same dice at every distance, or a plant changes shape as you walk up.
- `greenhouse.html?p=mesquite.0,mesquite.1` shows forms side by side.
- Wind: never multiply `uTime` by something that changes, or the sway speeds up the longer the game is open.
- Growth (`grow` in `sim.js`): size never goes down. Pace is set by `PACE`, the final size by how well a plant has done over about two years (`vigour`), and trees lose light to taller neighbours (`sun`).

## Seeds

- `SEEDING` in `species.js` says how each kind multiplies: seeds at the start, crop, how it travels, how long it sleeps in the soil and whether it holds others back.
- In `sim.js`, `grow` ripens crops (see "Seeds and crops"), `scatter` and `settle` send seeds out, `sprout` wakes the ones in the soil and `gather` puts a crop in your vault.
- `seeds.js` draws the seed icons, and has the pen (`PEN`) every picture is drawn with. `Sower.ripe` lists what floats over plants: ripe, and of a kind whose pouch has room.
- Every seed you sow can be had back (see "Lost seeds").
- Who planted a plant never matters for gathering. `World.clear` saves whatever is ready on a plant it removes. A seed you have only just sown comes back too.
- `SPECIES[k].size` (average metres, full grown) is measured from the models in `Plants.takePictures`.

## Graphs

- `records.js` takes a reading every four weeks (`world.records`): each kind's number and biomass (`MASS`), and the `READINGS` of the land. It is saved with the planet, and thins itself out past 360 readings.
- `graphs.js` draws them. To add a graph, add a line to `READINGS` and its value in `take`.

## Weather and arrival

- Wind and water: `airing` in `sim.js` is how fast wind dries things, and it is used for the ground, for ponds and for damp in the air. So shelter keeps land moist everywhere. The crater is humid only because it is still; `bio.porous` then lets rain run straight through until there is soil to hold it.
- Wind: `World.breeze` blows over the whole place and nothing you grow slows it. `blow` shelters the tiles around each plant (`WAKE` is how far that carries), and `world.wind` is what is left on each.
- `weather.js` lists the spells (`SPELLS`): how likely, how long, what they do to heat, damp and wind. `World.wait` brings one every five minutes of play on average (`CALM`), after the first rain; `World.forecast` runs it week by week; `Life.weather` and `Sky.update` show them.
- `flight.js` has two flights. The opening comes in from space (`cross`, then `fall`), for a planet nobody has landed on. A hop to another place (`hop`, `rise`, then `fall`) stays below the clouds: haze closes over the ship, the land changes, and it comes out over the other place. Neither plays with reduced motion.
- When the land changes, `present()` in `main.js` has to clear everything drawn for the old place: `Creepers.use`, `Windfall.clear`, `Vents.use`.

## The album

- `album.js`: one small picture a year, from a fixed point above the treetops and always in afternoon light (`yearbook` in `main.js`). Past `Album.MOST` every other picture goes and they are taken half as often. It is stored under its own key (`Store.ALBUM`), so it can't put the planet's save at risk; if room runs out, old pictures go first. `Lapse` plays it in the field notes.
- `Snap` in `studio.js` takes a picture without making the graphics card wait. Portraits and the album share it.

## The calendar

- `calendar.js`: the rules run in steps, and `ONE_DAY`, `MONTH` and `YEAR` say how many make a day, a month and a year. An hour of play is about a year at normal speed. The code still calls a step a week in places, from when a year was 48 of them; only the calendar turns steps into dates.
- The sun keeps its own, slower time (`DAYLEN`), so that days are long enough to enjoy.

## The ship

- Food and travel are reached from the ship: `aboard`, `tapShip`, `hail` (the marker over it, only until you have been aboard once) and `onDeck` in `main.js`. You have to be within `HATCH` metres. `globe.js` is the planet you choose a place on, and each place is a pin at `bio.at`.
- It runs on hydrogen, made from water by its solar panels. The game never explains this outright: there are only the panels and cells beside the ship. Keep it that way.
- Travel is a workshop idea, `engine` in `tech.js`, paid for with inspiration. `World.price` makes sure it can always be earned in the place you are. After that, each place opens once you have been to the one before it (`open` in `main.js`). `home.cells` are lights that come on when the engine is mended.
- Its sensors decide what the vault opens: only plants whose minerals are in the ground (`bio.survey`). That is why places share a few plants and not all.

## The mangrove coast

- `bio.sea` turns it on. `Coast` in `terrain.js` is the shore, and `SEA` how high the tide goes. `World.tide` is the level now, `turning` which way it is going, `tideIn` floods every tile the sea can reach (`sea`) and lays mud where roots `grip` (`mud`, `s.built`).
- Here `flood` is not the water of the moment but the mean depth over a whole tide (`drowned`), so what a plant needs does not change twice a day.
- `salt` is in % of sea water. It settles to `salty(i)`: `brine` falls off up the creek, and a pan just above high water is saltier than the sea. It is a factor like the others, `only` in places with a sea.
- A storm tide (`surge` in `weather.js`) raises `swell`. The shapes of the plants are in `shore.js`, the sea beyond the plot is `offshore` in `land.js`.

## The planet from space

- `planet.js` decides how alive it looks. `goalShare` is the share of its goals a place has met, and `planetOf` turns the shares of all places into a stage (`PLANET`), how far the green of each place goes (`reach` in its own colours, `spread` beyond that), clouds and blue. All green starts at a place that has been grown; there is none before that. Values drift between the stages, so every goal shows a little.
- The planet itself is one shader in `flight.js` (`paint` feeds it): seas below a level, rivers in the low canyons, ice at the poles. `land()` in it keeps every place on dry ground.
- Opening the travel page starts from how you last saw it (`notes.planet`) and grows into how it is now (`greened` in `main.js`).

## Food

- `tech.js`: the workshop. The first bite of every dish is worth `worth(dish)` inspiration (1 to 3, and 1 for a secret one), and `TECHS` cost it. `World.tech` holds what has been made and what it took. Inspiration is never stored: `World.spare` adds it up from the dishes made. Everything can be had in the end, and `test.js` checks that there is nearly a third more than the tree costs.
- The suit has two levels each of magnet, boots and heels, added up in `World.suit`. `attract` in `main.js` is the magnet (`prefs.magnet` turns it off), `walk` uses the pace and lets you onto a ledge you have jumped above, and `jump` the push.
- Numbers ask the world: `hold` (the hopper), `most(k)` (a seed pouch), `larder` (the pantry). Tool sizes are in `widths` in `main.js`. Planets saved before the workshop get `KEPT` for nothing.
- `World.pour(..., part)` pours one part of the hopper (the sieve), or `mulch`: a cover that slows drying and turns to soil. `World.call` is cloud seeding. `World.coming` is the next weather, settled `AHEAD` of time so that the weather watch tells the truth.
- The story: years in space on printed rations. The ship's printer can make real food from what you grow.
- Memories are written in the present tense, as if it were happening, to someone called only "you". They share a kitchen, a yellow table and a harbour, and never say that they are memories. `eat` in `main.js` shows them.
- Every place should have enough dishes that can be made from it alone (`World.local`), and goal gifts should be among them. New foods go at the end of `FOODS`, because tried mixes are saved by place in that list.
- `foods.js`: `FOODS` (which plants give them) and `DISHES` (what they need, and the memory each brings back). Only plants people really eat from have an entry, and it is the part they eat: seeds, leaves, sap, flowers, pods, roots or fruit.
- `pictures.js` draws every one of them flat, in the style of the seed icons (`FOOD_ART`, `DISH_ART`). `galley.js` has a small shape for the few that fall by themselves (`FOOD_SHAPES`); `Windfall` lays those under ripe plants.
- When a food or dish goes or changes its name, say in `SWAPS` what it counts as now, so older pantries keep their worth.
- Mixing: `World.mix` tries a tray of foods, one of each. `PARTS` is what each dish is made of, and no two dishes may share a set (`test.js` checks). `nearest` and `verdict` in `foods.js` pick the dish you were closest to and say what is missing or doesn't belong. `World.known`, `hunch` and `tried` are what you have worked out, and they travel with the ship.
- When a mix is no dish, `flopOf` decides how it goes wrong (`FLOPS`: a brick, glue, a puddle...) from what is in it, always the same way for the same mix. `flopArt` in `pictures.js` draws it in the colours of the food to blame, with the foods themselves sticking out. "Best forgotten" shows one of each kind, worked out from `World.tried`.
- Dishes with `secret` are jokes to stumble on. They are left out of `REAL`, so out of every count, hint, silhouette and gift. Only their `tell` slips out, when half of their foods are in the tray and nothing else is.
- A goal with a `gift` brings back that recipe, or another one from the same place if you had found it already (`World.reward`).
- Each dish has a `wish`, which is what you catch yourself thinking about before you know it, and a `memory`, for the first bite. Neither names the dish or says it is a memory.
- `World.gather` gives seeds and food together. With the seed pouch full it still gives food, and the marker shows the food instead of the seed. `World.food` is the pantry (up to `PANTRY` of each), `World.made` the dishes made so far.

## Other places

- The order is the order of `BIOMES`: open desert (`savanna`), Riverlands (`desert`, its key from when it was the first and only place), crater, highland. `FIRST_PLACE` is where new planets begin. Each has its own test: open desert is heat, no rain and no nitrogen; Riverlands is clay; the crater is ground that holds no water, and heat; the highland is wind and cold.
- The open desert never gets rain (`arid`). `World.pave` lays its gravel and its few pockets of deep water, `gives.lift` is water that tree roots share at night, and `World.crowd` keeps trees and shrubs apart. Its plants are drawn in `dryland.js`.
- The Riverlands are laid out by the river. `World.flats` gives every tile `plain` (the flood plain, 0 to 1) and `verge` (the banks), and puts deep water near the banks. `bio.mud` is the clay that floods bring back each week, `thirst` dries the high ground, and `World.hush` keeps trees and shrubs apart except on the verge. Its own plants are `RIVERSIDE`, drawn in `riverside.js`.
- Riverlands saved before that (no `rv` in the save) begin again: `Store.open` swaps them for `World.anew`, the same land with nothing on it and everything the traveller carries.
- `BIOMES` in `biomes.js` lists the places you can fly to: climate, starters, goals and colours (`look`). `new World(seed, flat, 'crater')` makes one; the land itself is a class in `terrain.js`.
- `fly` in `main.js` stores the place you leave under `Store.AWAY` before anything else moves, then `World.board` carries seeds, food and dishes over. Nothing happens in a place while you are away. The ship can fly once it has rained in the desert.
- Climbers: `climbs` in a species lists the trees it needs (`CLIMBS` and `World.held` in `sim.js`). It takes a ground place on the tree's tile, stands where the tree stands and falls with it. `climb.js` makes its model for every form of every such tree by feeling for the bark, and `Plants.refresh` draws it with the tree's own matrix. `aGrown` is how far up it has come.
- The crater: rain from the start but bare lava and no soil. `bio.bake` heats bare rock, `bio.sear` burns soil off where there is no shade, and `bio.leach` lets draining rain take nitrogen where no roots hold it, so closed jungle is what keeps the place alive (`U.uSteamy` turns the light green and brings the mist). `gives.crack` turns rock into soil, rain washes away what no roots hold, and vents (`World.vents`) steam. `vents.js` draws them; nothing roots on their tiles (`World.hot`). There is no river, and hardly any wind except in the `gale` spell, which only blows here.
- The highland: cold, windy and under snow (`World.snow`, melting above `FROST`). `scour` works out the warmth of each tile from stillness, sun, cover and `gives.warm`, so planting close together brings the thaw, and growth is slow until then (`brisk`). The pond is a frozen tarn that thaws late. Plants stop only part of the wind on open ground (`gale`); the rest takes the shelter of the land, `World.haven`, so trees gather in hollows and behind cliffs and the open stays moor (`stats.moor`). Low thawed ground stays wet (`mire`) and turns to bog. `blizzard` and `thaw` are weather that only cold places have. `alpine.js` has its plants.
- Snow is drawn by `snowAt()` in `core.js`, from the green channel of the wind texture. Snowfall is `Life.flakes`, and you can walk on a frozen tarn (`frozen` in `main.js`). A layer with `cold` is only offered where it can snow.
- `uAsh` turns sandstone into another rock in every shader (`ash()` in `core.js`), and `uDye` is its colour. `Sky.tint` changes the light.

## Patch notes, pins and comfort

- **Every update that goes out needs an entry at the top of `CHANGES` in `changes.js`**, with the next `id`. The game shows it once to everyone who has played before (`news` in `main.js`, remembered in `prefs.news`). Someone brand new never sees it. Plain words, what the player will notice.
- A pinned dish is `notes.pin`, so it comes along between biomes. `pinCard` draws it; a half remembered dish shows only the part you know.
- `World.ailing` finds plants losing health, by kind, with the commonest cause. `grave` means three or more and over a fifth of that kind: only those raise the marker, the dots on the round map and the message. The map rings all of them. A few plants are always on their way out.
- Text size is `--text` on the root, and every font size is written `calc(Npx * var(--fs))`. Small screens cap it over the land.
- `scanColours` swaps every scan ramp for colour-blind eyes, and `body.clear` gives the dots shapes.

## Seeds and crops

- Two clocks per plant: `World.ripe` is its food (any grown plant, `EATEN` kinds only) and `World.set` its seeds, which only move while the plant `thrives` (every need graded `THRIVING` or better). 1 and over is ready, past `HANG` it drops. `bears` says what is ready, `offers` what you have room for.
- `STRAY`: plants in fair conditions lose a few poor seeds to the wind. That is how land fills in by itself, so it sets the pace of the whole map.
- Lost seeds: a seed you sow is always somewhere. `World.sown` remembers which plants and sleeping seeds are yours. When one of those dies, `drop` leaves its seed in `World.spent` (the last twelve of each kind, saved). `lying` lists those and the sleeping ones, `retrieve` takes one back, and a spade does it by itself (`glean`). Anything new that removes a plant or a sleeping seed has to keep that promise.
- The seed finder (`find`) shows them with the same floating pictures as ripe seeds. It is free when a kind has run out and there is no inspiration (`World.price`), so nobody gets stuck.
- Picking shows on the plant. In a plant's `make`, wrap what gets picked in `g.crop(x, y, z, f)`, where x, y, z is the point it hangs from (or `pick` for a share of the blossom). Those corners carry `aAt`, and each plant `aGone`: 1 is picked clean, 0 is ripe.
