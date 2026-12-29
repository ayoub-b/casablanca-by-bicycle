# Casablanca by bicycle

**Play it: https://ayoub-b.github.io/casablanca-by-bicycle/**

[Cross Casablanca from Route d’Azemmour to Route de Rabat](https://ayoub-b.github.io/casablanca-by-bicycle/?place=traversee-atlantique). Start a free ride and follow the route, or press G to let the bike steer. The plan features 16 continuous rides. [Build a custom route](https://ayoub-b.github.io/casablanca-by-bicycle/facades/reseau.html#traversee-1n7-1o9) between any two distinct connected stops, then share the link.

[Compare seven streets before and after the changes](https://ayoub-b.github.io/casablanca-by-bicycle/facades/comparaisons.html). Each pair is captured from the same start at 2 pm in the game.

[Explore major roads across Casablanca’s 16 districts](https://ayoub-b.github.io/casablanca-by-bicycle/facades/reseau.html). Search in Arabic or French, filter for archival street views and choose among 2,772 ride starts. [Coverage, data credits and limitations](data/network/README.md).

[Explore 154 Carte.ma route entries, including the optional OSM sectors](https://ayoub-b.github.io/casablanca-by-bicycle/facades/atlas.html). See [data credits and limits](data/atlas/README.md).

[Compare 20 major avenues with Carte.ma and start a ride on any of them](https://ayoub-b.github.io/casablanca-by-bicycle/facades/axes.html). The street photos and comparison sheets load only in the separate gallery.

A bicycle ride through the real streets of central Casablanca, in the browser. No build step and no server code: the city is made from open map data when the page loads.

**Run it:** `python3 -m http.server` in this folder, then open http://localhost:8000. Any static host works, including GitHub Pages.

[Ride through Centre-Ville](https://ayoub-b.github.io/casablanca-by-bicycle/?place=centre-ville) · [Browse 864 addresses across 35 areas](https://ayoub-b.github.io/casablanca-by-bicycle/facades/visite.html) · [View the contact sheets on GitHub](facades/parcours/README.md)

The ride includes 864 named entrances across 35 sectors, including adjacent streets. Of these, 459 have custom upper floors. The [3D viewer](https://ayoub-b.github.io/casablanca-by-bicycle/facades/visite.html#45-model) uses the current game geometry. Drag to turn a building, switch between day and night, or zoom into an entrance. The older contact sheets are archives. The viewer is loaded separately from the game.

The [reference register](facades/sources.json) identifies 49 clear storefront views, 55 partial views, two building views, two archives and 27 brand references. The other 729 have no verified photo. A reference can cover only one part of a building. The other details and unseen elevations are interpretations. The street index matches the nearest usable bay to a mapped point within 30 m. It does not establish a cadastral match or prove that a business remains open.

### Three stops by bike

In the [main ride](https://ayoub-b.github.io/casablanca-by-bicycle/?place=centre-ville), start riding and open the map with M. Pick mixed stops, highlights, cafés or hotels. A bicycle beside a distance means the guide has calculated a route. The three-stop button shows the approximate total. Press G to follow the route automatically. Open the map to check remaining stops or end the route. Discovery progress stays in this browser under `casa.discoveries`. The [hotel comparison](https://ayoub-b.github.io/casablanca-by-bicycle/facades/visite.html#41-lobby) shows daytime and nighttime views from the same camera.

This repository includes the geometry and discovery checks. Run `node scripts/check-addresses.mjs`, `node scripts/check-facade-details.mjs`, `node scripts/check-scatter-uploads.mjs`, `node scripts/check-discovery.mjs` and `node scripts/check.mjs screenshots addresses districts` from this checkout. To compare worker canvases, run `node scripts/check-window-worker.mjs /path/to/previous-checkout`.

## What you can do

- **Ride** anywhere in the centre, and in CIL and Casablanca Finance City to the south-west, or simply follow the coast. Stop for tea, listen to the street or look around.
- **Go to** any street, corner (“Zerktouni Anfa”), café, mosque or district: type it, tap the map, or paste a Google Maps link. Jump there, or follow the painted line. `#@33.59,-7.62` after the page's address starts the ride at that point.
- **Stop somewhere**: mint tea at a café table, a bench in the shade, orange juice or warm bread from a cart (E).
- **Look around**: watch the street cats, knock a football back to the players, ring at people, change the radio, slip past the traffic.
- **Sit back** and let the bike visit the twelve places by itself.
- Any hour of the day, two cameras, photos, English, French and Arabic. Keyboard, touch and gamepad.

| Key | |
|---|---|
| Arrows, WASD or ZQSD | ride |
| Shift / Space | go faster / ring or honk |
| F, M, C, P, G, R | find a place, map, camera, photo, follow the way automatically, radio |
| J / L and I / K | look left / right and up / down |
| B / V | look back / return to the road |
| Escape | menu |

## Share a ride at street level

[Browse the 30 street views](https://ayoub-b.github.io/casablanca-by-bicycle/facades/relief.html) across 20 axes. Pick a view, then choose Ride. The bike points along the street while the camera faces the selected building. The gallery holds paired game captures. It links out to the archival Carte.ma imagery. The game loads neither the gallery nor those photographs.

Drag on the picture to look around without steering. The view stays put until you change it. Double-click or double-tap to recenter. On a controller, move the right stick and press it to reset. The 360° menu also works with touch dragging switched off.

Use **360° → Copy link** while riding to share your virtual position, heading, gaze and camera mode. The recipient starts a free ride. The angle link leaves their saved camera setting intact. Traffic, the hour and transient actions can differ. The ride uses a safe nearby arrival if the original spot is blocked.

The 30 reconstructions use interpreted storey counts, bay spacing, materials and signage from historical photographs. Only seven views show a full silhouette or give an unambiguous storey count. The other heights are estimates. The original storefronts may have changed. The 3D detail activates locally and releases its texture and geometry away from the street. Run `node scripts/check-relief.mjs` to validate the wall coordinates, starts, gaze and link format.

## How it is made

| File | |
|---|---|
| `src/city.js` | decodes the map; street graph, routes, collisions |
| `src/ground.js`, `src/buildings.js`, `src/sky.js` | streets and sea, the buildings, daylight |
| `src/mosque.js`, `src/landmarks.js` | the Hassan II Mosque; the other monuments |
| `src/anfa.js` | the tower of Casablanca Finance City |
| `src/civic.js` | Place Mohammed V (courthouse, Wilaya, post office, Grand Théâtre), the old town wall, the port |
| `src/mood.js` | what kind of street it is, and how much goes on there at which hour |
| `src/villas.js`, `src/gardens.js` | the villas of Anfa and the CIL; their hedges, gates and trees |
| `src/tramway.js`, `src/props.js`, `src/plants.js` | tram stops, wires and fences; lamps, parked cars and mopeds; trees |
| `src/street.js`, `src/clutter.js` | shop goods on the pavement, vendors' carts, market stalls, flags; crates, gas bottles, bins and chairs |
| `src/cars.js`, `src/people.js`, `src/life.js` | vehicles; people; everything that moves by itself |
| `src/drive.js`, `src/vehicles.js`, `src/carrossa.js` | alternate controls, geometry and donkey gait |
| `src/couriers.js`, `src/curbside.js` | delivery traffic and handoffs |
| `src/bike.js`, `src/rider.js`, `src/play.js`, `src/stops.js` | the bike, its rider, and things to do |
| `src/audio.js`, `src/soundscape.js`, `src/voices.js`, `src/radio.js` | sampled ambience and dialogue, procedural effects and radio |
| `src/surface.js`, `src/post.js`, `src/kit.js` | materials, image finishing, small tools |
| `src/device.js` | what the machine can carry; asks for less after a crash |
| `src/ui.js`, `src/map.js`, `src/words.js` | screens, maps, texts in three languages |
| `src/find.js` | finds streets, corners, places and coordinates; its list `data/places.json` is made by `scripts/build_places.py` |
| `src/talk.js` | what people say in Darija, notes on the streets |
| `scripts/walks.mjs` | pavements, zebra crossings and places to stand, to `data/walks.json` (run after `build_city.py`) |
| `scripts/fetch_layer.py`, `scripts/build_city.py` | map layers from Overture Maps to `data/city.json` |
| `scripts/infill.mjs` | houses along the street fronts the map leaves empty; run after `build_city.py` |
| `scripts/scans.py` | walls, roads, paving, sand, grass and bark from scanned surfaces; run after `build_textures.py` |
| `scripts/build_textures.py`, `scripts/people.sh` | pictures and people in `assets/` |
| `scripts/blender/` | models made in Blender (`pip install bpy pymeshlab scipy scikit-image`): `cars.py`, `moped.py`, `facades.py`, `clutter.py`, `tailor.py` (clothes sewn round each body and simulated while it walks), `cloth.py` (the rider's clothes in the wind) |
| `scripts/check.mjs` | browser tests: `node scripts/check.mjs [screenshot folder] [test names]` (needs Playwright) |

To rebuild the map: `pip install pyarrow shapely`, run `fetch_layer.py <theme> <type> <folder>/<type>.parquet` for `buildings building`, `transportation segment`, `base water`, `base land`, `base land_use`, `base infrastructure`, then `build_city.py <folder>`.

## Free riding and optional game mode

**Ride** starts a free ride. The garage is open, with separate bike choices for free riding and the game. Cats, people, cafés, weather and traffic remain in the city. **Menu → Settings → Clear view** hides the instruments, subtitles and notices. The riding controls and sound remain available.

Open **Menu** during a ride to switch between bicycle, motorbike and skateboard. The donkey cart is tucked away under **Menu → Settings → Carrossa**. The choice is saved on this device. Switching brings you to a stop in the current street. A timed race temporarily puts you back on the bicycle.

Hold forward to pedal, open the throttle, push off or walk the donkey. Use Shift or the double arrows for more speed. Let go to coast or slow the cart. Brake to a stop, then release and press again to back up. Press C or tap the camera to see the handlebar instruments, watch the skateboarder balance or look down the reins.

For races, collections and rewards, turn on **Menu → Settings → Game mode**. Turning it off returns to free riding and keeps past records and collections. Both preferences are local to the browser.

Open **Menu → Casablanca Cup** while riding. Pick a course and ride through the blue ring before finishing in the gold ring. Each course has three time targets. Earn six stars across the series to unlock the lagoon frame in the garage.

| Event | Start | Split | Finish |
|---|---|---|---|
| Market run | Clock Tower | United Nations Square | Marché Central |
| Harbour sprint | Marina | Casa-Port | Clock Tower |
| Garden crossing | Mohammed V Square | Sacré-Cœur | Twin Center |

The clock follows simulated riding time, starting on the first forward pedal stroke. Stopping along the way counts, opening a menu pauses the run, and a hard impact adds three seconds. The race clock warns you about upcoming turns and wrong-way riding. If blocked, use the road button in the menu to rejoin behind your current position for a three-second penalty. A translucent green cyclist and a matching marker on the minimap replay your personal best for that course. Times, splits and up to 20 minutes of route samples stay in this browser’s local storage.

On touchscreens, slide farther from the middle of the steering arrows for a sharper turn. Touch high on the brake for light pressure and slide down for full braking. Hold to stay stopped, then release and press again to back up. Dirt and setts offer less grip than asphalt.

Enable **Atlantic showers** beside the time controls for rain, reduced visibility and wet-road braking. The setting persists locally and the extra audio only downloads with rain and sound enabled. Weather locks when a race starts. Dry and wet rides have separate records and replays. The Cup counts the higher medal on each route across both conditions.

On supported devices the sound section of the menu offers **Off**, **Light** and **Full** vibration. Light keeps event cues and skips continuous road feedback. Full also gives brief pulses on rough surfaces. Reduced motion defaults to Off. The game uses the browser Vibration API or a connected gamepad’s dual-rumble actuator. iPhone Safari does not expose the Vibration API. The brake gauge and bell animation also work without phone vibration.

## Checking performance

Open **Menu → Settings** after riding to see average fps and the 95th and 99th percentile frame times. Samples exclude menus and hidden tabs. The extra rows count uninterrupted riding above 5.4 km/h in daylight, darkness or rain. Use **Save performance report** to download a local JSON summary with frame counts, timings, startup, quality, resolution, decoded audio size and available vibration interfaces. Nothing is transmitted. A detected interface does not verify physical feedback. In a console, `ride.resetPerf()` clears the sample and `ride.perf()` reports startup time, active quality, decoded street audio bytes and frame statistics. Timing is local to the page.

### iPhone memory and recovery

On iPhone the ride draws pavement along buildings, villa lawns and wall shading from nearby pairs of endpoints. Each layer reuses one quad and one fixed instance buffer. The visible section refreshes after 32 m or a change in draw distance. Secondary repeating textures use at most 512 pixels across. The rider keeps the 1024-pixel texture even on High. Auto caps the drawing scale at 1.5 and skips the extra 8 ms frames on 120 Hz displays. iPhones and iPads both cull distant batches before the first full render and compile shaders as needed.

Free rides on iPhone save a local position about every 12 seconds outside crashes and challenges. If Safari restores a recent interrupted session, **Load city with lower memory use** starts with reduced effects for that session, even if the saved preference is High. A restart after a reported graphics loss uses the same lighter settings. Opening [the lighter launch](./?startup=light) directly also works if the browser did not retain the session record.

Run `node scripts/check-perimeters.mjs` to test the moving ground layers. Run `IPHONE=1 node scripts/check-recovery.mjs` to test an interrupted iPhone session with lost session storage and saved High quality. These simulate browser behavior. Physical device testing is needed to measure the iOS termination threshold.

### Tablet startup

On iPad the opening view loads first and other materials compile when they are first needed. Safari can report a Mac user agent and a fine primary pointer with a trackpad. The ride checks touch capability as well so the tablet keeps its touch controls and mobile rendering budget. The app imports the vendored renderer directly, including on browsers without import maps.

After 15 seconds without visible progress or 35 seconds of loading, **Try lighter startup** and **Diagnostics** appear. The same [lighter start](./?startup=light) is available directly. It temporarily reduces texture sizes, shadows and extra effects for that session. It preserves saved settings and the selected destination. A normal open uses the usual settings after a successful start.

Run `node scripts/check-tablet.mjs` with Playwright for the fallback controls and flat-road shading regression. Use `WEBKIT=1` for WebKit. It checks the darkest row of a uniformly lit plane with the full postprocessing passes at several viewport sizes. The half-resolution occlusion filter must use depth samples and view rays from matching pixel centres.

### Recovering a ride

If WebGL reports a lost context, rendering and sound stop. **Save report** downloads a JSON file before **Restart ride** reloads the scene. The GPU had the only remaining copy of some meshes and textures, so context restoration by itself cannot continue the scene. A same-tab reload with a recent unfinished session pauses before rebuilding the city when the browser retains the relevant records. Use **Load city** to proceed. No graphics loss handler or timer reloads the page.

Use [Ride diagnostics](./diagnostics.html) to read, download or clear saved records without allocating the city. Open it on the same origin in the same browser session. In private browsing, download the file before closing the session. Storage can be unavailable or lost on a process restart. The interruption screen can still export the in-memory report if the page survives.

The performance download includes `diagnostics.current` and `diagnostics.previous`. The ride samples every five seconds while drawing and at key events, keeping 20 samples and four recent fault records per session. The report includes the build, reported OS and browser versions, scene and quality settings, coarse 200 m in-game cell, drawing buffer size, frame stalls, renderer counts, texture loading, map size, decoded audio size and JS heap estimate where available. It excludes GPS data, search text, shared links and raw error messages. Records stay in this browser unless you share the file yourself.

A `webglcontextlost` event confirms graphics loss. An `unfinished` record is the last available sample before an unexpected interruption or another visit. Neither tells you whether iOS killed a process for memory pressure. Safari may terminate a page without delivering any final event. GPU allocation totals and system termination reasons are unavailable to page JavaScript.

Run `node scripts/check-memory.mjs` to check cache limits and storage behavior. Run `node scripts/check-recovery.mjs` with Playwright and WebGL 2 to exercise an unfinished reload, an actual induced context loss and restoration, report downloads and a manual restart. `CHROMIUM_PATH` selects a local Chromium executable. `FAST=1` skips the shader warmup and first draw.

### Browser checks

Run `node scripts/check.mjs screenshots systems audio phone challenge` for feature checks. The challenge test positions the bike at each gate to check scoring. Run the separate `course` test for a simulated controller ride through live traffic. The controller can use the same penalised recovery as a player. Its log shows how often it did so. Set `HARBOUR_TRIALS=3` for repeated Harbour Sprint rides with 100 m sector timings. Run `node scripts/check-routes.mjs` to check the divided carriageways, wall clearance and travel direction separately. Browser tests simulate vibration calls and cannot measure the physical vibration motor.

For real-time sampling, run `node scripts/check.mjs screenshots benchmark`. The default harness uses SwiftShader for compatibility. Set `NATIVE_GPU=1` to let Chromium choose the graphics driver and verify the renderer in the output. Use `SCENE_SECONDS=200` for three 200-second scenes. The benchmark includes transitions and reports each scene separately. Software rendering rates do not establish device performance. For phone validation, ride through the market, a busy boulevard and a night street, then check frame times after the device has warmed up.

## Park to ocean

Choose [Park to ocean](https://ayoub-b.github.io/casablanca-by-bicycle/?place=5km) and start a free ride. The same 5 km route is available in Menu. From Boulevard Moulay Youssef by the Arab League Park it passes the Rialto, Marché Central, Casa-Port and the Medina before reaching the coastal road beside the Hassan II Mosque. Use the map and turn arrows, or choose **Follow automatically** in Menu. Steering takes back control. Clear view hides guidance. You can leave the route at any time.

If traffic blocks the automatic rider, the bicycle slows down, rings its bell and searches nearby for a way round. In a blocked lane the rider waits. Manual steering and assisted riding both use the same collision response. Run `node scripts/check-gap.mjs` to check the steering and restart conditions.

The performance download in Settings includes `parkToOcean` for the latest ride. Each row covers a kilometre of the original route, with frame counts, FPS and frame times in milliseconds while moving. Stops, menu time and detours more than 20 m from the line are excluded. The timing report stays on the device.

The line follows mapped streets in the simulation. It measures 5,000 m along the centreline. Taking corners wide or leaving the route changes actual travel. Check the map with `node scripts/check-coast.mjs` and the loaded ride with the `coast` browser test.

On the side streets, watch a shop open or a counter sell out and refill. Six original generated backdrops sit behind the glass. The tenants and their opening hours are fictional apart from the sourced names described below. A shopper who asks about a taxi in Darija can leave with the same bag and wave down a passing red cab. The driver needs a clear kerb and a gap in traffic. The latch uses a new Sound effect positioned at the actual door. These encounters depend on traffic and the time of day.

Run `node scripts/check-cab.mjs` to test boarding in both directions and stock changes. The `coastRide` browser test steps an automatic rider along the street network with traffic, and `coastViews` renders individual viewpoints on Low. The first checks simulation continuity and the second checks what actually draws. Neither measures sustained performance on a phone.

## A short ride through the centre

Choose [Cinéma Rialto](https://ayoub-b.github.io/casablanca-by-bicycle/?place=rialto), [Marché Central](https://ayoub-b.github.io/casablanca-by-bicycle/?place=market) or [Rick’s Café](https://ayoub-b.github.io/casablanca-by-bicycle/?place=ricks) and start a ride. The landmark links position the bike for a view of the street front. You can also find all three by name in **Go to**. Try the afternoon with headphones and the radio off.

The street fronts in `src/frontages.js` are original 3D interpretations of these Wikimedia Commons photographs.

- [Cinéma Rialto](https://commons.wikimedia.org/wiki/File:Cinéma_Rialto_à_Casablanca_le_19_juillet_2026_-_Photo_Bertrand_SOUBEYRAND.jpg) inspired the drum, stepped roofline and red wraparound lettering.
- [Rick’s Café](https://commons.wikimedia.org/wiki/File:Entrance_to_Rick’s_Café_in_Casablanca.jpg) shows the twin palms, grilled salon windows, white balustrade and wooden doors.
- The [Marché Central clock arch](https://commons.wikimedia.org/wiki/File:Κεντρική_Αγορά_Καζαμπλάνκα_1821.jpg) and [produce displays](https://commons.wikimedia.org/wiki/File:Casa_didier55_004.jpg) informed the market gate and stalls.

Dimensions and street positions are approximate. The café footprint was added near its mapped point of interest. The two sides of the market share a gate design. The interiors are closed. No photographs are bundled.

## Place des Nations Unies

Start a free ride with `?place=excelsior` or `?place=hyatt`, or search for either hotel in **Go to**. Both map pins have separate viewpoints on the square. Ride around the clipped corner of the Excelsior for the bilingual entrance sign. At the Hyatt you can pass between the columns of the canopy. The interiors are closed.

The models in `src/hotels.js` use the following visual references.

- The [Excelsior façade](https://commons.wikimedia.org/wiki/File:Hotel_Excelsior,_Casablanca.jpg), [corner entrance](https://commons.wikimedia.org/wiki/File:1000255G_(7609032172).jpg) and [1931 street view](https://commons.wikimedia.org/wiki/File:Casablanca-HotelExcelsior_1931.jpg) informed the seven bays, shutters, metalwork, paired arches and tile patterns.
- The [Hyatt windows and flags](https://commons.wikimedia.org/wiki/File:Hyatt_Regency_Casablanca.jpg) and [entrance canopy](https://commons.wikimedia.org/wiki/File:Hyatt_Regency_Casablanca4.jpg) informed the horizontal reveals, glazed podium, timber trim and paired columns.

The Excelsior occupies part of two mapped buildings. The Hyatt uses separate footprints for the tower and podium. Heights, room counts, signage, colours and the less visible elevations are approximations. All textures specific to the hotels are drawn in code. The game makes no requests for reference photos.

Run `node scripts/check.mjs screenshots hotels` with an existing output directory to capture the square, entrances and evening lighting.

## Four district rides

Append a place query to the game URL to start a free ride. The models use street photographs as visual references. Geometry, relief and window textures are generated in code. The game does not download the photographs.

- **Place des Nations Unies** — `?place=bmci`, `?place=cafe-de-france` and `?place=globe`. Follow the tram curve from the [BMCI offices](https://commons.wikimedia.org/wiki/File:BMCI_-_Banque_marocaine_pour_le_commerce_et_l%27industrie_si%C3%A8ge_social_le_31_d%C3%A9cembre_2022.jpg) to the terrace under [Socifrance](https://commons.wikimedia.org/wiki/File:عمارة_socifrance.jpg). The [street view](https://commons.wikimedia.org/wiki/File:Casablanca_Tramway.jpg) informed the lower façades. The [Zévaco globe at night](https://commons.wikimedia.org/wiki/File:Downtown,_Casablanca.jpg) informed the coloured ribs. Four openings remain for cyclists.
- **Boulevard Mohammed V** — `?place=lincoln`. The Hôtel Lincoln opposite Marché Central is an imagined restoration based on a [historical view of the boulevard](https://commons.wikimedia.org/wiki/File:%28Boulevard_de_la_gare_%C3%A0_%28...%29Du_Taillis_btv1b53213083r_1.jpg) and two views of the surviving façade ([balconies](https://commons.wikimedia.org/wiki/File:Casa_didier55_008.jpg), [arches](https://commons.wikimedia.org/wiki/File:Ruined_Facade_of_Hotel_Lincoln_-_City_Centre_-_Casablanca_-_Morocco.jpg)).
- **Habous** — `?place=habous`. Ride around the [Mahkama du Pacha](https://commons.wikimedia.org/wiki/File:Mahkama_du_Pacha.jpg) from the monumental doors to the [arcades](https://commons.wikimedia.org/wiki/File:Quartier_Habous_Casablanca.jpg) and [shopfronts](https://commons.wikimedia.org/wiki/File:Habbous_5.jpg).
- **Maârif** — `?place=maarif` frames [both towers](https://en.wikipedia.org/wiki/File:Twin_Center,_Casablanca.jpg) and the [main staircase](https://en.wikipedia.org/wiki/File:Twin_Center_2.jpg) from [Boulevard Zerktouni](https://commons.wikimedia.org/wiki/File:Twin_Center,_Boulevard_Mohamed_Zerktouni,_Casablanca.JPG). The Inwi sign reflects the period of the photographs. The original `?place=twins` race checkpoint remains in place.

At street level, look for the pâtisserie beside the café, the book display beneath the Lincoln arcade, the potter and metalwork stalls in the Habous and the perfume and watch displays at the Twin Center. These shops and the items for sale are imagined scenes. They do not represent a directory of actual tenants. Ride past the glass at an angle to see the reflected street change. Windows share the existing vehicle reflection probe. Low settings and devices that skip local reflections use the sky.

The four sidewalk patterns in `src/pavement.js` share a terrazzo texture with the rest of the city. The Habous use separate stone and zellige borders. The floor finishes and drain covers are visual details. Projecting stalls and street furniture use the game's existing collision map.

These are exterior models. Heights, side elevations, signs and shop layouts are approximate. The stairs are decorative. Run `node scripts/check.mjs screenshots districts` with an existing output directory to check registration, search results, arrival points and visibility on return.

## Ten more neighbourhood rides

These 240 ground-floor frontages sit on 226 buildings. The names come from the game's Overture places index. Each group covers a neighbourhood and nearby streets. It follows the rideable map, so administrative boundaries may differ. The facades, furnishings and signs are artistic interpretations. Positions use nearby street-facing bays and business listings may have changed.

| Start a ride | First address |
| --- | --- |
| [Gauthier](https://ayoub-b.github.io/casablanca-by-bicycle/?place=gauthier) | La Cantine de Gauthier |
| [Racine](https://ayoub-b.github.io/casablanca-by-bicycle/?place=racine) | Organic Kitchen |
| [Bourgogne](https://ayoub-b.github.io/casablanca-by-bicycle/?place=bourgogne) | Café Rossini |
| [Palmiers](https://ayoub-b.github.io/casablanca-by-bicycle/?place=palmiers) | Bloom Chocolaterie |
| [Les Hôpitaux](https://ayoub-b.github.io/casablanca-by-bicycle/?place=hopitaux) | Browse Coffee & Brunch |
| [Derb Ghallef](https://ayoub-b.github.io/casablanca-by-bicycle/?place=derb-ghallef) | Boost Coffee Abdelmoumen |
| [Belvédère](https://ayoub-b.github.io/casablanca-by-bicycle/?place=belvedere) | Amoud Belvédère |
| [Liberté](https://ayoub-b.github.io/casablanca-by-bicycle/?place=liberte) | Eden Club Cinema |
| [Sidi Belyout](https://ayoub-b.github.io/casablanca-by-bicycle/?place=sidi-belyout) | Royal Mansour Casablanca Hotel |
| [Beauséjour](https://ayoub-b.github.io/casablanca-by-bicycle/?place=beausejour) | Jean Mermoz (Café Avion) |

Search for an individual name in the game and use Share to copy its link. The first entry in each group in `src/addresses.js` uses the neighbourhood slug. Other entries use `?place=adresse-` followed by the place index.

This archive covers the first [240 models](https://ayoub-b.github.io/casablanca-by-bicycle/facades/atelier.html#87). Compare each one with its predecessor in the [gallery](facades/README.md) or inspect the [ten street views](facades/rue/README.md). The [source register](facades/sources.json) records what each published image shows. It distinguishes 33 clear storefront views, 34 partial views, one archive, one building view and 21 brand references. The other 150 entries have no verified exterior. These ground floors are live. The game loads only the local design parameters and never requests photographs from third parties.

The [16 individual studies](facades/selection/README.md) include a new local reference for Amoud Belvédère and a partial night view for Iloli. Their dedicated geometry and canvas painters reuse the shop’s existing mesh and texture. The atlas regions reserved for signs and interiors remain compatible with the general model. The drawings of the halls, reflected buildings and planting interpret what can be seen through the entrances. They do not reconstruct the buildings above the shop or the rooms beyond the windows.

With Playwright installed, run `node scripts/render-facades.mjs screenshots 87 186 108` to recreate the three café studies. Omit the point IDs to check all 240 in sequence. The script isolates one model at a time, uses the street renderer’s materials, checks for retained textures and geometry, and frames tall projecting signs from further away. Use a street view to judge scale, neighbouring buildings and daylight.

Each active shop uses one mesh with a texture painted in a worker. Nearby shops stream in within 92 metres (66 in light mode). At most 12 are retained on desktop, 7 on touch devices and 5 in light mode. The game releases the geometry and texture when the shop leaves this set. Older browsers can paint during idle time instead.

After updating the map, run `node scripts/check-addresses.mjs` to verify the point indices, building edges, names, arrivals and geometry. Run `node scripts/check.mjs screenshots addresses districts` for the link, mesh retirement, scenery and landmark checks in Chromium.

## Between landmarks

Start a free ride at the [neighbourhood café near the Rialto](https://ayoub-b.github.io/casablanca-by-bicycle/?place=shops) or the [msemen counter](https://ayoub-b.github.io/casablanca-by-bicycle/?place=bakery). Try 16:00 with sound on. Stop by the counter for a little while to hear an order. Shoppers, stock, shutters and lights follow each trade’s hours. An empty wooden counter remains after closing.

Start at the [covered shopping arcade](https://ayoub-b.github.io/casablanca-by-bicycle/?place=arcade) and choose Free ride. Visit in the afternoon to see both the bookshop and the café. The bookshop closes at 20:00 and the café at 23:45. The building footprint comes from the game map. The tenants and scenes are fictional.

The 14 shop bays share a 3.12 m recessed passage. Four have modeled displays or furniture. The shop shader draws the deeper interiors. The roof passes street sound through the open front while the bicycle stays outside the columns. The passage uses original code and artwork. The design takes inspiration from [Blendi’s Manhattan](https://patch.gg/games/blendi/manhattan/source), especially its use of a few detailed rooms alongside less expensive windows. Run `ARCADE_ONLY=1 node scripts/check.mjs screenshots streetStudy` with an existing screenshots folder to test the link, camera stability and business hours.

The six trades in `src/commerce.js` have 48 invented Arabic and French signs. The city assigns signs once when the walls are built, in order of how many different names each shop already has nearby. At the current 4,308 assigned locations no two identical names are less than 100 metres apart in straight-line distance. Background windows use a separate set of signs. Five additional café names come from nearby Overture points in `data/places.json` and appear once each on a suitable wall within 17 metres of the point. Their displays and hours are illustrative. Sidewalk width determines whether there is room for wares, a seller and a queue.

Passing walkers can join the queue and continue on foot with their purchases. All 1,453 staffed shops have an exit. At 614 narrow or deep sites only one customer at a time approaches the counter. Each path is checked against the installed buildings, furniture, kerbs, tracks and walk network. The original two-person queues keep their surveyed exits. The 94 connectors in `src/approaches.js` cover frontages beyond a direct pavement link. Three include a kerb wait and use the same gap and driver yielding checks as other crossings. Run the `district` browser check after changing the street geometry. It walks the connectors, checks clearance against the loaded scene and verifies each handoff to the pavement network. The counter remains visible beyond the range of its detailed stock on Low.

At unsignalled junctions drivers compare their arrival times and road priority. A queue of stopped cars pulls away in stages. On the bike, the three-speed hub briefly eases pedal force during shifts. A northwesterly breeze changes drag and wind noise, with shelter from nearby buildings.

## Street audio

New rides start with the radio off. Existing settings are preserved. Press R to cycle stations. Try the bell near people at Marché Central, let go of the pedals to hear the freewheel and ride toward the seafront to hear the surf.

After a map jump, the game populates nearby streets immediately. At crossings, walkers look both ways and approaching cyclists can prompt a sidestep. Vendors turn toward the rider. Cars and buses have separate acceleration profiles and brighter brake lights when slowing down.

**Daba** is a fictional local delivery service. Look for its insulated boxes near Marché Central. Couriers filter past queues and sometimes start before a green in dry conditions. At an accessible curb a customer can walk over, take a bag and return to the pavement. If the way stays blocked the pair can abandon the exchange. The courier checks for approaching traffic before pulling out.

Run `node scripts/check-couriers.mjs`, `node scripts/check-drive.mjs`, `node scripts/check-carrossa.mjs` and `node scripts/check-body-language.mjs` to test the simulation without WebGL. In Chromium, `node scripts/check.mjs '' travel handoff courierVisit travelAudio` checks mode switching, a staged curbside transfer on the market map, live courier traffic and the audio lifecycle. Replace the empty quotes with an existing directory to save screenshots and audio.

Drivers choose their outgoing street before reaching the intersection. They ease off for a bend and keep rolling when the street continues straight. Listen for changes in engine load and the air valve as a bus stops. On the bicycle, pressure peaks twice each crank revolution. The chain responds to that pressure, the frame rocks from side to side and the rider shifts weight during braking. Full vibration adds a light tap when you take up the pedals at low speed.

The camera controls where you hear each nearby speaker and passing vehicle. The browser uses headphone spatialisation (HRTF) for up to three foreground sources, or two on devices reporting four or fewer CPU threads. Other sounds use stereo panning. Buildings muffle sounds behind walls. Eight short probes on the height map set the street reverb and estimate the delay, direction and level of the first reflection from a passing vehicle. This approximates the street geometry. Headphones make the change easiest to hear.

Audio loads after sound is enabled. Of the 26 stereo backgrounds across six settings, 23 are excerpts from eight Casablanca field recordings, totalling 10 minutes and 44 seconds before crossfades. The three surf backgrounds, additional effects and six fictional Darija speakers use OpenAI Sound. Engine speed tracks throttle, shifts and closing speed. Close passes line up with the nearest approach of a bus, scooter, car or tram. At cafés, glasses, chairs, coins and the espresso machine stay at the table as you move on. During nearby dialogue, a filter briefly reduces competing frequencies around 2.1 kHz in the background. `src/voices.js` maps each greeting to its Arabic caption, start and duration. There are no floating speech bubbles. Turn on Subtitles in the sound menu for a single caption at the bottom in the selected language. Clear view hides it. Missing effects fall back to procedural sound where available.

The nearest mapped coastal point steers the surf. Facing inland softens the spray, and a building between rider and water attenuates the waves. The new `surf3.mp3` and `details.mp3` use OpenAI Sound. The latter packs five cat calls, a purr, four sleeve brushes, three panel impacts and a tram brake into one mono file. The same cat remembers a close visit. A pedestrian can call out without any physical contact. Fabric only sounds on overlap, while the panel sound follows collision strength. Bus engine position is estimated 3.6 m behind the vehicle centre.

Run `node scripts/check-rhythm.mjs` to simulate incidental sounds and café dialogue over three one-hour runs. This checks cue selection, excluding sounds embedded in the field recordings. In a separate browser test, run `mkdir -p listening`, `node scripts/check.mjs listening corniche` and `ffmpeg -f s16le -ar 48000 -ac 2 -i listening/corniche.pcm -af "afade=in:d=0.25,afade=out:st=32:d=1" listening/corniche.wav`. The 33-second listening test stages a cat, a sleeve brush, a bus, a car contact, a tram stop and a turn beside the Atlantic. It uses the game mixer with the radio and random events off.

Nearby footsteps follow the walk cycle, and cup sounds follow a seated drinker or a café order. The mixer chooses the closest contact of each type, pans it relative to the camera and suppresses sounds behind walls. Brake pressure triggers the lever and controls the friction sound together with wheel speed and wetness.

The motorbike, skateboard and donkey cart use separate effects made with OpenAI Sound. Engine pitch and filter follow speed and throttle. The skateboard sound follows wheel speed and road surface. Hoof sounds use the animated walk and trot phases. The mixer fetches the selected mode’s file on demand, releases it on switching and cancels pending dialogue requests when the rider moves out of earshot.

Each field excerpt lasts 28 seconds, with a high-pass filter, level matching and a crossfade on playback. File suffixes follow the order of the listed start times. The scenes evoke similar settings around Casablanca. Marché Central uses recordings from covered markets elsewhere in the city. In `market3.mp3` the closest counting phrases were separated by time, frequency and stereo correlation. They play from the west stall via `vendor.mp3`, in sync with the remaining stereo crowd. Some background sound remains in the separated voice.

| Audio files in `assets/audio` | Recording and credit | Start times in seconds |
|---|---|---|
| `avenue.mp3` | [Morning traffic, mopeds and horns](https://freesound.org/people/kyles/sounds/451107/) by kyles, [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | 5.9 |
| `avenue2–5` | [Morning traffic](https://freesound.org/people/kyles/sounds/451119/) by kyles, CC0 | 4, 34, 65, 102 |
| `alley`, `alley3`, `alley5` | [Old Medina alley, footsteps and birds](https://freesound.org/people/kyles/sounds/451114/) by kyles, CC0 | 0.6, 50, 93 |
| `alley2`, `alley4` | [Medina alley and birds](https://freesound.org/people/kyles/sounds/451113/) by kyles, CC0 | 13, 70 |
| `market` | [Covered market, butcher stalls and voices](https://freesound.org/people/kyles/sounds/451096/) by kyles, CC0 | 0.4 |
| `market2–5`, `vendor` | [Old Medina covered market](https://freesound.org/people/kyles/sounds/451097/) by kyles, CC0 | 5, 38, 75, 109. The counting is from the excerpt starting at 38. |
| `terrace`, `terrace2–3` | [Street café with mopeds and traffic](https://freesound.org/people/kyles/sounds/451105/) by kyles, CC0 | 0.4, 30.5, 60.9 |
| `balcony`, `balcony2–5` | [Rue el Oraibi Jilali at 22:30](https://archive.org/details/aporee_39524_45177) by speltier, radio aporee, [Public Domain Mark](https://creativecommons.org/publicdomain/mark/1.0/) | 1.8, 36, 67, 103, 145 |

The scooter in `close.mp3` also uses 12.22–15.46 seconds from the street café recording.

`src/locations.js` shuffles each setting's recordings and prepares the next one five seconds ahead. It keeps at most two decoded backgrounds and reuses a cached buffer if you turn back. Run `node scripts/check.mjs '' audio placesAudio longAudio` to test six environments including the seafront, head turns, stall placement, 155 seconds of transitions at the market, rain and the decoded audio budget.

For the 50-second stereo demonstration, run `mkdir -p listening`, then `node scripts/check.mjs listening listen` and `ffmpeg -f s16le -ar 48000 -ac 2 -i listening/ride.pcm -af "volume=3dB,alimiter=limit=0.84:level=false:attack=4:release=100:latency=true,afade=in:d=0.15,afade=out:st=48.25:d=1.75" listening/ride.wav`. It stages encounters and street widths using the ride mixer with the radio and random events off.

To hear a staged 12-second ride past a taxi to a tea table, create a directory called `listening`, run `node scripts/check.mjs listening soundcheck`, then run `ffmpeg -f s16le -ar 32000 -ac 2 -i listening/street.pcm listening/tea.wav`. This uses the browser audio mixer and a scripted sequence of positions and cues.

The ambient exchanges in `src/conversations.js` use 32 edited takes from the six saved fictional voices. Friends can start a reply over the end of a phrase. Both speakers keep independent mouth motion and positions. A second pair can carry on a quieter conversation independently, with its own position, filtering and timing. Only the foreground conversation gets optional subtitles. For example, listen for shoppers by the market gate during the day, a couple outside the Rialto in the afternoon or friends ordering tea. Turning the camera pans the speakers. Moving out of earshot cancels the next reply. Groups normally wait 90 seconds. A close call or the return of a cyclist can prompt a specific response during that rest. After the first audible line, the topic rests for 20 minutes across both pairs, except for sales, taxi requests and orders. Direct greetings and warnings have a separate 90-second rest per Arabic phrase.

The 39 direct reactions in `assets/audio/casa/reactions` and ten additional two-person exchanges use fictional Casablanca voices generated with OpenAI Sound. Their Darija, French and English captions live in `src/replies.js` and `src/local-talk.js`. Each reaction loads on demand. A late reply is discarded if the speaker is gone, too far away or behind a building. The first wall reflection of a foreground voice is panned separately from its direct sound. Turning away from someone at a table softens the higher frequencies.

Ring once near someone, ring again after four seconds, then try returning later. After a brush, stop nearby or keep riding. Memory lasts for this simulation, with up to 15 minutes for recognition, three minutes of caution after contact, and a 65-second rest per direct take. Recycling a walker clears their history. Run `node scripts/check-encounters.mjs` and `node scripts/check-impact.mjs` for the state and contact checks.

To reproduce the two listens, run `mkdir -p listening` and `node scripts/check.mjs listening neighbours impatient`. Both renders use the game mixer with staged movements and interactions. The first café order is scripted. The later recognition and the pedestrian responses use the encounter rules. Export stereo with the following commands.

```sh
ffmpeg -f s16le -ar 48000 -ac 2 -i listening/neighbours.pcm -af "afade=in:d=0.35,afade=out:st=40.4:d=1.6" listening/neighbours.wav
ffmpeg -f s16le -ar 48000 -ac 2 -ss 12 -i listening/impatient.pcm -t 26 -af "afade=in:d=0.35,afade=out:st=24.4:d=1.6" listening/impatient.wav
```

There are also 32 two-person conversations in `src/local-talk.js`. They cover everyday matters like lost keys, crowded roads to Aïn Diab, an order waiting downstairs and small change at the market. Each exchange loads as a single short MP3 only when selected. The two lines retain independent lip movement, direction and timing. Run `node scripts/check.mjs '' talkCity` to decode all 64 lines and test a conversation through the mixer.

The shop exchanges in `src/orders.js` add 24 edited takes from the same six fictional voices. Customers can ask about fresh bread, order a noss noss, ask for a phone charger or compare caftans. The rider hears each speaker from their own position, with optional Arabic, English or French subtitles.

Run `node scripts/check-streets.mjs` for traffic, gears, shopper movement and dialogue checks. Run `node scripts/check.mjs screenshots audio shops streetVisit frontages` with Playwright for the audio, phone and street view checks. Set `CHROMIUM_PATH` to use a local Chromium executable.

## Light in the streets

The lighting follows the [Afterlight article](https://developers.openai.com/blog/building-afterlight-with-astra) in separating the view-independent part of diffuse lighting from live shadows and reflections. Casablanca has a moving sun. The offline calculation samples the path of the sun at 08:30, 13:00 and 17:30, then the shader blends the two nearest fields using the sun direction. The direct light, sky visibility and shadow map are independent of this blend.

Run `node scripts/daylight.mjs` with g++ (C++17 and OpenMP) and ImageMagick installed to regenerate `assets/daylight.webp` after changing building footprints, heights or the wall palette. Each 8 m cell has up to four outdoor sample points. At each point the baker casts 16 horizontal rays to find nearby walls, then tests sun visibility along the height of each wall. A second set of rays samples reflected light from other façades and the pavement, including their sun visibility. Both diffuse bounces share one linear RGB field with a square root encoding. Pass an output path to the script to test a bake without replacing the production texture. This approximates the light at street level. Individual signs, windows, trees and passing cars are absent from the bake. A phone decodes a reduced copy and fades out the extra lighting samples between 42 and 76 metres. Recovery mode retains the sky visibility map alone.

Run `node scripts/check.mjs screenshots daylight` with an existing output folder to render Marché Central and the Medina with the wall light switched off and on. Both captures use the same camera, geometry, exposure, grain and shadow map. The test checks the pixel response and draw counts.

## Traffic contact and rider recovery

Traffic contact uses the swept outlines of both vehicles. A scrape preserves motion along the side of the car. A direct hit brakes the driver and can turn the rider, who braces and takes a recovery step at low speed. The bicycle and motorbike rigs plant the supporting foot in world space. At close range the driver uses the shared portrait texture, flexes both elbows and turns toward the rider without releasing the wheel. Run `node scripts/check.mjs screenshots cabin` to compare the three poses and verify parked cars stay empty. A map jump or a vehicle change resets the reaction.

A severe, direct collision throws the rider clear of a bicycle, motorbike or skateboard. Normal impact speed sets the threshold (7.25, 9.1 and 5.5 m/s respectively). Gravity controls the fall, then the rider slides, pushes up and remounts. Traffic brakes for the landing area. The camera briefly pulls out of first person and drive resumes after 2.86 seconds. The carrossa driver remains seated. Use `node scripts/check-tumble.mjs screenshots` for the three pose sheets, or set `MOVIE=1` for a 24 fps bicycle sequence.

Run `node scripts/check-impact.mjs` to check vehicle contacts and `node scripts/check-brace.mjs` to check the moving rig at 20, 30, 60 and 120 simulation steps per second. The [16 individual studies](facades/selection/README.md) include a new local reference for Amoud Belvédère and a partial night view for Iloli. Their dedicated geometry and canvas painters reuse the shop’s existing mesh and texture. The atlas regions reserved for signs and interiors remain compatible with the general model. The drawings of the halls, reflected buildings and planting interpret what can be seen through the entrances. They do not reconstruct the buildings above the shop or the rooms beyond the windows.

With Playwright installed, run `mkdir -p screenshots` and `node scripts/check.mjs screenshots impacts` to stage fifteen taxi contacts across the four modes. This also reports CPU step time in a touch viewport. Physical phone frame rate and vibration still need device testing.

## Street materials

The shop atlas, market stalls and continuous terrazzo surface in assets/tex are original AI-generated material sources. Their smaller copies load first. The images depict fictional interiors for eight trades and four market counters. Arabic and French signs, columns, counters and sun response are separate. The paving shader forms seams and bevels at 30 cm intervals and varies gloss with wear.

Use `node scripts/check.mjs screenshots streetStudy` to capture the arcade, Marché Central, Medina, pavement and evening light. The test waits for the streamed materials and records camera pose, exposure and submitted geometry for every view. Each Low frame also gets a second capture after a 10 micrometre camera shift, with the same grain, exposure and shadow map. Use `STUDY_HIGH=1` for three 1280 × 720 desktop views.

At night a pedestrian samples the brightest nearby bay in the visible wall strips. The cloth shader uses its direction, intensity and colour temperature. Up to four people crossing the bicycle or motorbike headlamp cast soft shadows from approximate leg and upper body profiles. The evening test renders again with the shadows disabled and checks for newly illuminated pixels. These profiles approximate the moving body at street scale. A seated figure, outstretched arm or umbrella can differ from its shadow.

Each side of Marché Central switches its trays and canopies independently at 57 m. Within 6.8 m of a produce stall the renderer adds a layer of rounded, textured fruit. The crates share the same peel mesh and retain their smaller sun casters. On touch devices the closest vehicles reuse their distant body and wheel geometry for sun shadows while keeping the detailed mesh visible. The test measures submitted geometry. A hardware frame-time comparison needs the same device, quality setting, route and thermal state.

## Ground contact and rain

The rider, tyres, pedestrian soles, benches, market trays and vendor carts share one soft contact pass. Foot positions come from the planted walk and seated animations on both armatures. Coverage follows the distance to the pavement. Sun shadows are separate. On phones the bike and rider cast simplified silhouettes, with separate steering and articulated limbs. A severe landing refreshes the sun map on contact. People who can see it turn to look, and the closest walkers slow down outside crossings.

The [Afterlight lighting breakdown](https://developers.openai.com/blog/building-afterlight-with-astra) inspired two more changes. Small balcony railings and foreshortened road tiles give way to simpler geometry or drop out beyond visible range. Wet stone and asphalt sample the local environment already captured for vehicle paint. In rain, Medium and higher settings render a mirrored street view with a 115 m far plane, skipping the ground and the sun pass. Its longer side is capped at 640 pixels on desktop and 360 on phones. Phones can reuse it for two frames between updates when the camera moves slowly. Surface roughness and water depth control its sharpness.

With Playwright installed and a screenshots folder, run `node scripts/check.mjs screenshots streetBench` for three seeded Low views at 844 × 390. Each view measures submitted triangles with the sun pass on and off at the same instant. Run `node scripts/check.mjs screenshots streetLight` for fixed-camera comparisons of local contacts, the environment probe and the extra rain camera. The rain camera has its own cost, logged separately from the main view. Sustained frame rate still needs a device run.

## Buying oranges at Marché Central

[Ride to the market](https://ayoub-b.github.io/casablanca-by-bicycle/?place=market) during opening hours, from 06:00 to 20:00. With sound enabled, approach the green awning beside the gate and stay near the counter. Let the nearby conversations finish. The buyer asks for a price, the seller answers and the buyer orders two kilos. The last line cues the bag on the scale. A single bag moves from the metal pan to the two animated grips. The customer leaves with the bag and rejoins the pavement along Boulevard Mohammed V. The gathering places around the stalls account for the building footprint and leave room for gestures.

Run `node scripts/check-streets.mjs` to check the order of the Darija lines and what happens if the rider leaves before the order. Run `SALE_STUDY=1 node scripts/check.mjs screenshots streetStudy` to stage the animation independently of audio playback, measure the rendered bag position and follow the buyer out to the pavement.

## People and performance

Walkers steer around people who have stopped outside shops, keeping to one side until clear. Pedestrians shift weight in two steps to make space, look for traffic and turn their shoulders during greetings. The voice envelope drives gesture accents. The walk animation corrects drift when a shoe is planted. Run `node scripts/check-body-language.mjs` to exercise these movements.

Yellow and orange delivery riders carry insulated boxes from the fictional Daba fleet. They look for space on both sides of a queue, lean as they weave and merge when space opens. Some take priority at unsignalled junctions and start up to 1.6 seconds before green on dry roads. Predicted conflicts with the rider, other vehicles, pedestrians and trams still slow them down. Run `node scripts/check-couriers.mjs` for traffic scenarios and `node scripts/check.mjs '' courierVisit` to check a market visit.

56 fictional portraits generated with OpenAI's image model share eight 3D MakeHuman bodies. Each body has a second Blender rig with different joint positions, proportions and motion. The two profiles share geometry and a draw call at the same detail level. Lower memory configurations can fall back to the original eight. Swinging bags follow the selected wrist path and stride length follows leg proportions. Two extra texture sheets supply 48 of the faces. Each nearby person uses an individual portrait, cheek and chin adjustments, build and hair tint without a separate draw call. Blender reshapes cheeks and jaws, maps the portrait texture to the face and builds glasses for Khadija and Driss. The game uses expressions, blinking and small nods for nearby people. Every 20 milliseconds, the voice track drives jaw aperture and lip width separately using energy in different frequency bands. These controls approximate articulation and do not recognize phonemes. Eyes track the other speaker, with brief glances away. A nearby walker can turn toward the bell, angle into a sidestep and return to their path. Use `node scripts/check.mjs "" passing` to test 5 m/s passes on both sides at 30 and 60 simulation steps per second, with and without a bell on open and narrow pavements. The original character meshes remain a fallback for browsers without gzip stream decoding.

Rebuild the eight compressed character files from the repository root with `blender -b -t 3 --python-exit-code 1 -P scripts/blender/portraits.py`. Append `-- /path/to/cast.blend` for the editable mesh and projection study. To regenerate the 48 additional fits in `src/faces.js` and an editable 56-person study, run `blender -b -t 3 --python-exit-code 1 -P scripts/blender/neighbours.py -- /tmp/neighbours.blend`. Blender also fits caps on the head bone for selected outfits. Clothing colours, rig playback and lighting run in the browser. The phone uses precompressed 768-pixel copies of the three sheets. Rebuild them with `for f in men women portraits; do convert assets/people/$f.webp -resize 768x -quality 86 assets/people/$f-mobile.webp; done`.

The two closest detail levels include an inner mouth, folded scarf linings and a fitted hair shell. Only the highest level draws individual curls. The face material keeps eyes and lips aligned while the head turns. After changing the portraits or their fits, run `python3 scripts/measure-skin.py` with NumPy and Pillow to match cheek, ear and neck colour in linear light. To inspect the meshes in the browser, create a directory called `screenshots` and run `node scripts/check-faces.mjs screenshots`. Set `MOBILE=1` to use the touch textures.

To rebuild both the base bodies and the eight retargeted animations in `assets/people/strides.bin`, run `blender -b -t 3 --python-exit-code 1 -P scripts/blender/strides.py -- /tmp/strides.blend`. The Blender file contains the eight editable alternate rigs. Run `mkdir -p screenshots` followed by `GAITS=1 node scripts/check.mjs screenshots rigs` to compare each pair over a 32-frame walk cycle.

Use `node scripts/check.mjs screenshots cast` to see the characters through the game's renderer. For a moving touch-viewport smoke test, run `MOVING_STREET=1 node scripts/check.mjs '' district`. It samples completed renders on the way from the shops to Marché Central. Software rendering timings describe the test computer. For sustained performance on a phone, use the riding report from the menu. On Low, carved façade details use distance from eye level and wall orientation to choose their mesh. Adjacent detail ranges update in the same frame. On Low and Medium a fan of rays across the building heights rejects small details hidden behind a block. The fan updates over four frames during ordinary travel and immediately after a long jump. Add `PROFILE=1` to compare the submitted geometry with and without that test at the same camera position.

For a 25 fps animation study, create a directory called `speech` and run `node scripts/check.mjs speech dialogue`. Pair the frames with the first 6.0125 seconds of `assets/audio/neighbours.mp3`.

## Credits

- Map data © OpenStreetMap contributors ([ODbL](https://www.openstreetmap.org/copyright)) and Overture Maps Foundation.
- [three.js](https://threejs.org) (MIT). Lalezar and Alexandria typefaces (SIL OFL).
- People: MakeHuman bodies, clothes and hair (CC0), taken from ara3d-data; items by Margaret Toigo, Elvaerwyn, culturalibre, RehmanPolanski, aethelraed, mindfront and wdg. meshoptimizer (MIT) and esbuild (MIT) are used only to prepare them.
- Leaves: photographed leaves of Poly Haven’s island_tree_01 (CC0). Plaster, peeling paint, asphalt, pavers, tiles, sand, grass and bark are made from [Poly Haven](https://polyhaven.com) scans (CC0): white_plaster_02, white_rough_plaster, white_stucco_02, asphalt_04, large_floor_tiles_02, square_concrete_pavers, concrete_pavers_02, coast_sand_01, leafy_grass, bark_willow_02.
- Things on the pavements are [Poly Haven](https://polyhaven.com) models (CC0): Barrel_01, bananas, barrel_03, cardboard_box_01, cement_bag, ceramic_pot, compost_bags, concrete_road_barrier, covered_car, dirty_football, exterior_aircon_unit, fire_hydrant, folding_wooden_stool, food_apple_01, food_lime_01, food_pomegranate_01, gallinera_table, hand_truck, jug_01, lemon, metal_jerrycan, metal_stool_02, metal_trash_can, modular_street_seating, old_tyre, painted_wooden_bench, painted_wooden_stool, planter_box_01, planter_box_02, planter_pot_clay, plastic_bottle_gallon, plastic_broom, plastic_container, plastic_crate_01, plastic_crate_02, plastic_crate_03, plastic_jerrycan, plastic_monobloc_chair_01, portable_generator, potted_plant_02, potted_plant_04, power_box_01, round_wooden_table_02, security_camera_01, small_lpg_tank, standing_chalkboard_01, street_rat, tea_set_01, trashbag, utility_box_01, utility_box_02, water_manhole_cover, wicker_basket_01, wicker_basket_02, wooden_crate_01, wooden_crate_02, wooden_ladder_02, wooden_stool_02, yellow_onion.
- The other textures, vehicles, buildings, music, sound effects and the walk were made for this project; the brands on the billboards are invented.
- Photographs on Wikimedia Commons and Openverse were looked at to get the trams, buses, taxis and buildings right. None of them is part of the game.

Most landmarks follow their mapped footprints; the heights of most ordinary buildings, and what their fronts look like, are estimates. The tram stops stand near their real places, moved to where the map leaves room.

The idea comes from [Mastafa Foufa’s Casablanca ride](https://mastafafoufa.com/ride/casablanca/). This is an independent version: its code, models and design were written from scratch.

### South Casablanca

Open the map and search for [Californie](https://ayoub-b.github.io/casablanca-by-bicycle/?place=californie),
[Aïn Chock](https://ayoub-b.github.io/casablanca-by-bicycle/?place=ain-chock),
[Marjane Californie](https://ayoub-b.github.io/casablanca-by-bicycle/?place=marjane) or
[Marjane Mers Sultan](https://ayoub-b.github.io/casablanca-by-bicycle/?place=marjane-mers-sultan).
Choose directions to ride there, or start there directly in Free ride.

Roads, mapped buildings and public destinations use [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
via [Geofabrik Morocco](https://download.geofabrik.de/africa/morocco.html), 25 December 2026 extract, under ODbL.
Missing footprints, heights, street furnishings, shop interiors and entrance details are interpretations.
Exterior reference photos informed the street proportions, garden walls and gates in
[Californie](https://www.mubawab.ma/fr/sd/casablanca/californie/villas-et-maisons-de-luxe-a-vendre)
and the attached buildings and shutters in [Aïn Chock](https://www.mubawab.ma/fr/sd/casablanca/ain-chock/maisons-a-vendre).
The photos are not bundled.

Rebuild from the pre-extension data at abeb020 with Python, Shapely 2 and osmium.
Use a fresh scratch directory for each extract. Keep the original walks and approaches for the exit matching step.

```sh
python3 scripts/south.py morocco.osm.pbf scratch path/to/abeb020/data
node scripts/walks.mjs data/city.json data/walks.json
node scripts/relink.mjs path/to/abeb020/data/walks.json
node scripts/skyview.mjs scratch/sky.pgm
convert scratch/sky.pgm -define webp:lossless=true assets/sky.webp
node scripts/daylight.mjs
node scripts/check-south.mjs
node scripts/check-short-visit.mjs
```

### Lighting and motion

The local Radiance environment is [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)
by Poly Haven (CC0, 1K). This is a lighting reference, photographed outside Morocco.
The sky shader aligns it with the moving sun and feeds a prefiltered environment shared by the ride.
The procedural sky also works if the HDR file cannot be loaded.

PBR surfaces use authored normals and roughness where available, with a shared detail texture
for untextured finishes. Local reflection probes update one face at a time. Wet ground also
uses a mirrored view, updated less often on phones. These are real-time approximations.
The film curve follows AgX. The temporal pass reprojects the camera per pixel, estimates
independent object motion from actor positions, rejects disocclusions and resets on camera cuts.
Shutter blur respects reduced motion. Low quality keeps sky lighting, materials, atmospheric
depth, ground contact decals and the colour transform, with expensive passes switched off.

Run `node scripts/check-optics.mjs` for the HDR, texture and motion checks.
For the same views on two revisions, make a clean worktree for the older version, then run
these from the new version with Playwright available. CHROMIUM_PATH may point to a local Chromium.

```sh
RIDE_ROOT=/path/to/old node scripts/check-light.mjs /tmp/old market rialto ocean bread wet night
POSES=/tmp/old SAMPLES=3 CHECK=1 node scripts/check-light.mjs /tmp/current market rialto ocean bread wet night
```

[Compare six matched street views](https://ayoub-b.github.io/casablanca-by-bicycle/compare.html) or [review the original lighting comparison](https://ayoub-b.github.io/casablanca-by-bicycle/compare.html?series=light).

Californie Mall has four shopping routes. People wait for gaps at two marked crossings, slow to collect bags under the canopy and separate at the waiting area or trolley returns. Run `FORECOURT=1` with the camera check to test the routes every 5 cm against the installed props. The south test also simulates eight minutes of merging at 24, 60 and 120 Hz. These are simulation time steps, independent of GPU performance.

`PROFILE=1` adds per-mesh camera counters to each JSON file. The top-level totals include other render work on that sample. The phone preset uses simpler distant parked cars, palm fronds and trunks while retaining the near models. Mobile emulation cannot measure sustained frame rate or thermal limits on a handset.

The gallery loads its lossless screenshots independently from the game.

In the outer districts, projecting Arabic and French signs use the trade and hours of their shop. Woven throws hang over solid balcony rails, leaving balconies with laundry free. Run `node scripts/check-visibility.mjs` to check the mobile visibility pass across 900 camera positions, including ultrawide angles and shadow updates. Run `node scripts/check-optics.mjs` to check that the attendant and trolley move independently in temporal reprojection.

Rebuild the mid-distance carved frames with `blender -b -t 2 --python-exit-code 1 -P scripts/blender/street_trim.py`. The output is `assets/street-trim.bin`. On phones, each intermediate window uses 242 triangles. The full model remains available for close views.

At Marjane, ride past the waiting area towards the trolley shelter. The attendant brakes if you cross in front of the cart. After docking it, he walks along the rows to check the locks. The rattle follows each 22 cm of travel and stops when the cart stops. The metal impact and lock clicks use the same spatial mixer as the street. Both benches use the normal rest control. Run `FORECOURT=1 node scripts/check-light.mjs screenshots marjane return` to check the forecourt and see the attendant up close.
Run `node scripts/check-south.mjs` to check the four destinations, road and pavement links, local building mix and shopping routes.
Run `node scripts/check-replies.mjs` to test the pause between speakers, including interrupted conversations.
