# Several people in one Barcelona

Each browser draws its own city, traffic, pedestrians, light and weather. Players share their names, outfits, movements and gestures. The game draws other riders in the street and on both maps.

| file | what |
|---|---|
| `src/together/people.js` | the twelve people, tops, bottoms, shoes and helmets shared by the page, game and room server. All bikes stay Bicing red. |
| `src/together/names.js` | what a name may be: 16 letters, no insults, however they are dressed up; made-up ones |
| `src/together/me.js` | who sits here, kept in the browser as `volta-me`; `me` on the window tells of a change; `?as=m12` plays as somebody |
| `src/together/wardrobe.js` | puts the choice on the rider |
| `src/together/wire.js` | a rider in 18 bytes |
| `src/together/rooms.js` | the lines to the rooms, which patches to be in, trying again |
| `src/together/track.js` | the way of one other rider, smooth again |
| `src/together/index.js` | tells ten times a second where one is; `LDN.together.see()` gives everybody else |
| `src/together/riders.js`, `distant.js`, `motion.js`, `names3d.js` | detailed and distant riders, poses and names |
| `src/together/give-way.js` | how local cars and pedestrians react to other riders |
| `src/cover/chooser.js`, `person.js`, `who.js` | choosing on the cover and in the menu; the person in the picture |
| `deploy/room.js`, `worker.js`, `stamp.mjs` | the server: a Durable Object for each room |

## The net

- **Patches.** The city is cut into squares of 768 m, each with a room of at most 30. A full room opens a second one, up to twelve. Within 150 m of an edge one is in the next room as well, and lets go of it at 200 m: whoever stands within 150 m of you shares a room with you, and nobody appears or vanishes at an edge.
- The version 2 greeting sends the face, helmet and three style and colour pairs in 23 bits, encoded as four Base64 characters. The room validates the code and only resends it when a rider joins or changes their look or name.
- **Packets.** One rider is 18 bytes, ten times a second while something changes, every two seconds while all stands still. The room gathers and sends one packet to all, ten times a second and only if there is news. Thirty riders are 5.6 KB a second for each.
- **Behind.** Others are shown about .15 s behind the news, up to .7 s on a bad net. Without news they ride on in the direction they had for 1.6 s, then fade; who stands still fades after 7 s.
- **Heights** are those of the flat town, as everywhere in the game: the receiver's own ground lifts them.
- **Alone.** The game asks for a room only if the page says there are some (`<meta name="rooms">`, put in by `deploy/stamp.mjs`). If nobody answers it asks again ever more seldom, 11 times in ten minutes. Nothing is ever shown about it.

## Car reservation

Protocol v2 keeps the 18-byte packet. Byte 15 uses way 5 for `car`. Only cars encode byte 10 in signed half metres per second. The other ways still use quarter metres per second. Cars send zero for crank. In byte 16, `CAR_FLAGS.brake` (1) means brake lamps, `flash` (2) means a headlamp flash and `slide` (4) means a handbrake slide. Bits 8, 16 and 32 are free. The first `you` greeting includes `now`, the server time in milliseconds since the Unix epoch.

A car joins the next room within 220 m and leaves it beyond 255 m. Track limits are per way. The car profile allows the full encoded speed. It still shares the bicycle coasting and correction settings until there is driving data to tune them.

The game ignores ways without a renderer. `together.register('car', draw)` returns a function that unregisters it. Each frame, `draw(cars, dt, street)` receives smoothed samples, elapsed seconds and the traffic list. Both lists are reused. Clear any remaining models when the group becomes empty. Append one traffic outline to `street` for each car on the ground.

An outline has `{ x, z, fx, fz, hl, hw, v }` for centre in metres, unit forward vector, half length and half width in metres and speed in m/s. Even offline, `traffic.riders[0]` is the local player. Assign the local car outline there while driving, keep it current and restore `traffic.riders[0] = traffic.bike` on exit. The local client does not yet send or draw cars.

## Arriving together

The first player keeps the ordinary start. At the opening and on a map landing, `src/together/starts.js` checks the current room before announcing the new position. A new arrival prompts stationary players to send their positions again. The flight and the controls keep running. Moving cancels the search. If earlier arrivals have yet to send after 1.6 seconds, each gets a place in the search order.

Bikes look for a gap within 60 m on the nearest street and up to two neighbouring streets. They face the direction of traffic and keep right. The search checks both wheels against parked cars, walls, posts and moving vehicles and leaves at least 3.15 m to other riders. On foot, a crowded map destination or interview exit uses nearby pavement with a clear path back. If no suitable spot exists, the normal destination stays in place. The camera eases into a changed destination during descent.

## The other riders

A host without rooms makes no new asset requests. On a host with rooms the first other rider triggers the renderer import and the shared low-detail meshes and colour sheet. The four nearest people within 16 m get their own detailed face, outfit and moving bike. A rider keeps that place until 19 m unless somebody gets at least 75 cm closer. A quarter-second dissolve covers the change while the poses match. Each rider has independent colour, helmet and wind uniforms.

The closest 30 people within 160 m share a skinned mesh in `src/together/distant.js`. Its joint matrices also move the wheels, handlebars and pedals. The main view draws just the low-detail riders and those changing detail. The moving shadow pass draws the whole group with this one mesh. Nothing in the group is marked fixed. Shared pedal cycles cover straight riding. Other poses use the same solvers and recorded gait as the player. The existing packet gives a jump flag and stride phase, so the receiver estimates the time in the air. A trick signal has no subtype and shows a raised hand.

Names face the camera up to 40 m, fade at the edge and yield to nearer names where they overlap. Teal dots on both maps show the other people in the street and in flight. Going indoors or below ground takes a rider out of view. Cars predict crossings and leave a gap. Walkers step aside. When another browser has a clear lane where this one has a stopped car, only the local picture bends around it. Traffic is still local and riders never push one another.

Rebuild `public/data/companions.json` and `public/data/companions.webp` with `node tools/together/distant.mjs` after changing the public head list or the distant clothing meshes. The baker uses the existing public heads and wear files.

## The server trusts nobody

Pages of other hosts are refused. A line may send 15 messages a second, 30 at once; more is left out, much more ends it. Bytes that `put()` could not have written end it too. At most 16 lines from one address in a room, 150 new ones a minute. Names go through the same filter again. Others learn a number made from the page's secret key, never the key. Nothing is written down or logged; what a sleeping room must remember hangs on the lines and goes with them.

## Names

`rude()` looks at what was typed, before signs are taken away. A word on the lists also counts with figures or signs for letters, starred or missing vowels, repeated letters, letters of other alphabets that look alike, or spelled out in pieces. The lists are written 13 letters on. A new word belongs into `WHOLE` if it may stand inside harmless ones (then it counts only by itself), else into `WITHIN`; a real name it catches goes into `SPARED`. After a change try it on all names of Spain, [marcboquet/spanish-names](https://github.com/marcboquet/spanish-names): of 99,162 it catches 17, each of which is the word itself.

## Checks

```
node --test tools/together/*.test.mjs                          # names, smoothing, the room server, the game's side against it
node tools/together/street.mjs dist-public                     # one browser and 29 simulated riders, pictures and frame costs
node tools/together/robots.mjs 300 --patches 10                # riders without a page; --host for a server that runs already
node tools/together/local.mjs dist-public 8787 [address]       # a built copy with rooms, on this computer
```
These checks run the room server locally with `npx wrangler dev --local`. The street check stamps the supplied build for rooms, writes two pictures to `work/together/street/` and checks that leaving the room removes all riders. It measures the same scene without, with, with and without the other riders for 24 frames each. Each sample includes calls, triangles, CPU submission time and elapsed time through the GPU readback. The pose update is timed separately. Use an otherwise idle GPU for timing comparisons.

## The people

Choose a face, helmet, top, bottoms and shoes on the cover or under You. Each garment has eight colours. Random keeps a typed name. Old saves keep the jacket colour and drop any bike colour. The film keeps Rosie in her original clothes.

Add people to the end of `PEOPLE` in `src/together/people.js`. Choose a public head without a likeness, check both sides, and set its default clothes. The indices are part of the room protocol.

Run these from the worktree root to regenerate the pictures.

```sh
node tools/hero-bake.mjs
node tools/hero/arm-bake.mjs
node tools/together/faces.mjs
node tools/together/cover.mjs draw bike,walk
node tools/together/cover.mjs pack
```

The first command bakes meshes for both cuts at play and distance detail. Film detail for the cover goes in `work/hero/data/wear` except for Rosie's original outfit, which also ships with the film. The first-person arm only loads with a T-shirt.

The cover draws the background, heads, helmets and garments separately in the two film poses. Each cached layer in `work/together/layers` has a JSON receipt. Remove the corresponding receipt before redrawing a changed piece. Packing writes `public/cover/who/` and `src/cover/who.js`. The two halves of each WebP hold the image and the dye mask. Mask alpha holds depth and one bit for exposed skin. The browser only requests the chosen layers and compares depths at each pixel. Shoes are outside the walking picture. The default Rosie uses the original cover directly.
