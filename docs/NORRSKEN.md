# Norrsken House Barcelona

Find **Norrsken House Barcelona** on the map, at Passeig del Mare Nostrum 15. Walk to the revolving door on the city side. Press **E** to enter without ringing. The five company bells to the right still start interviews from the street.

| Floor | Where to go |
| --- | --- |
| −1 | Inner Flow spa: changing rooms, showers, four pools, sauna, infrared, steam, heated couches, float tank. Use a lift or the stairs by the lockers. |
| 0 | Reception, FIKA by the beach windows, Inner Flow gym, Shala, Flow Cycle and Zendō. |
| 1 | Enginy in P1.08, Orbit and Earthshot. |
| 2 | Turn left out of the lift. Remotely and Alinia AI are at neighbouring desks by the sea. Cooltra has a glazed office on the right of the corridor, beside the washrooms. |
| 3 | Delfos Energy in P3.04, Town Hall and library. The steps of the Town Hall climb into the club. |
| 4 | Norrsken Club: Skapa, speakeasy, dining room, long table, lounge, living room by the sea. |
| 5 | Rooftop: sofas under the timber frame, red tables, wide steps, view over beach and sea. |

## Check a visit

1. Walk up to reception. Press **E** for the directory. At FIKA, order a flat white. Reopen the menu: the café tab should have increased by €3. This is a game counter, separate from bike hire. Sit on a free chair and stand up again.
2. Try to walk through the closed gates. Press **E** at a reader. Only that lane should open. On the way out it opens from the inside without a tap.
3. Walk up to any lift and select floor 2. Check that the small map changes. Use **E** under the Remotely sign to start the AI Engineer practice interview. Walk out of the interview to return to the same floor. This is a fictional exercise, not a job listing or a transcript.
4. Check the other company signs. Walk the main stairs opposite the lifts from the ground floor to the roof, the Orbit stairs from 1 to 2, the steps of the Town Hall from 3 to 4 and the spa stairs from 0 to −1. There is no menu on any of them. Leave through the revolving door or the beach exit by FIKA. The street map and crowd should return.
5. On the roof, change the time of day and the rain. Sun, sky, lamps and rain should follow without a jump.

## Remotely practice interview

The first choice is about a developer in Argentina negotiating pay with a US startup. The next steps put you on the client team as a forward-deployed engineer: follow a voice order through the AI and kitchen printer, take a timed call, then hand the system over. Check that the pay outcome changes when you share the range and that the monitor waits for your answer before highlighting the error. Try all three reception hints on repeat visits.

The people in the case, dialogue and dollar figures are fictional, not pay data or a real client story. See Remotely’s [developer programme](https://www.remotely.works/developers), [pay and fee structure](https://www.remotely.works/pricing) and [AI work](https://www.remotely.works/deploy-ai). Run `node tools/interview.mjs remotely` for both difficulty levels. Check the answer labels in the full city as well as the standalone interview, because the city also loads the time and weather controls.

## How the house is made

`src/norrsken/entrance.js` locates the house in the city. Inside, coordinates are in metres, with the sea at z = 0 and the city entrance at z = 27.4. The long axis runs towards the slanted end of the building. `plan.js` maps the members’ floor plans to this frame. `tools/norrsken/` generates the architecture, furniture, signs, walkable surfaces, obstacles and lighting. The front towards the city (`front.js`) is glass. Behind it the street shows a light version of the hall, `front.bin`: the faces of the house that an eye outside can see, with the light of the bake in their corners. `src/main.js` sets it into the street before the first picture, so nothing appears late. It is drawn through a stencil, as the way down to the metro is.

The spa (`tools/norrsken/spa.mjs`) follows the photographs of Inner Flow and the film by Fluidra: which rooms there are, how they look and what lies beside what. Their exact places are inferred. Its pools are real ground: seven treads, a floor 1.22 m down and walls that hold one in. `info.marks` and the `basin` entries of `info.floors` say where one goes in, stands, sits and lies.

Two further groups are not destinations: 8 is the main staircase from the ground to the roof, 9 the two glass courts with their galleries and bridges. `sight.js` decides which groups an eye can see, so the floors above and below are there when one looks through the stairwell, the opening of the Town Hall or a court.

The floor 1 and 3 layouts use the supplied plans. Floor 2 uses the same structure and the specified desk locations. The hall, the studio, the club and the roof use photo references and aerial pictures rather than measured plans. The main staircase follows the plan of floors 1 and 3 and frames of a filmed walk; its last flights, to the roof, follow one frame of the club. The lift has a button for −1 although the real panel shows none, so that players find the spa. The view through the windows is a simplified waterfront. See [Norrsken](https://www.norrsken.org/houses/barcelona), [Nido’s hall](https://somosnido.com/proyectos/norrsken-hall), [coworking spaces](https://somosnido.com/proyectos/norrsken-co-working) and [Inner Flow](https://innerflow.es/). Reference photos and floor-plan screenshots are not game assets.

## The outside

`src/models/norrsken_house.js` is a landmark like the others and stands in for the house and for the blue glass cube beside it, all in the metres of the house. It has no file of its own to download. The helpers beside it: `_norrsken_skin.js` (the one material of all glass), `_norrsken_roof.js`, `_norrsken_ground.js` (deck of FIKA, plaza, low wall, benches, hedge). Near and far share skin, frames and sun panels, so nothing jumps when one takes over from the other; the far version leaves out chairs, bulbs, rails and planks.

- **Skin.** Panes of 2.125 m, a quarter of the way from pillar to pillar, in rows at the heights `ROWS`. Which pane is what (`long()` and `end()`) follows the architects' photographs: one window in two on the two lower floors, three in four on the next two, a band of windows on the fourth. The shader works out a room behind every window from the direction of view; there are no pictures in it. Beach panes mirror the rows of palms from `src/green/seafront.js`, at their true places.
- **Hall.** The part of the tall glass between x = 15 and 23.5 is the baked hall (`front.js`, `front.bin`), the rest a simple hall worked out by the shader (`nHall`). After a change of the outline `WINDOW` in `entrance.js`, run `node tools/norrsken/front.mjs`: it makes `front.bin` out of the packed house in half a minute, without a bake.
- **Palms and lawns.** `src/green/seafront.js` lists them, measured from the aerial picture. `node tools/seafront.mjs` writes them into the cells of the map (as often as you like), then `node tools/bake.mjs 2_3 3_3 3_4` works those cells out. Do both again after cutting the map afresh.

Measured: outline (cadastre, the same as inside), number of storeys, joints and rhythm of the panes, colours, lawns, palms, plan of the northern roof (ICGC aerial picture, 10 cm). Taken from the inside: floor heights and the roof south of x = 1.2. Guessed: the height of the cube (nine storeys of 3.8 m after the architects' plan), its roof, where the letters hang on the beach side, the stairs in the gaps at both ends.

## Rebuild and inspect

Run from the repository root. The packed files in `public/data/norrsken/` are ready to use. No bake is needed for an ordinary build.

```sh
node tools/norrsken/plan-check.mjs
node tools/norrsken/walk-check.mjs
node tools/norrsken/wall-check.mjs
node tools/norrsken/sight-check.mjs
node tools/norrsken/bake.mjs
node tools/norrsken/look.mjs all noon work/norrsken/views
node tools/interview-test.mjs
```

The plan check writes SVGs under `work/norrsken/plan/`. The walk check needs no bake: it walks every stair up and down at a walk and at a run over the real floors and walls, tries every lift landing, goes in and out of every pool and round it, and proves that each company has room for a visitor and a host who see each other. The wall check looks round from every place one can walk to and tells where one would see through the back of a wall. The sight check opens the browser and compares some ten thousand small pictures, with all storeys drawn and with only those `sight.js` picks; up to about 3 % may be missing in under 1 % of them. The bake replaces `house.bin`, `front.bin`, the sign atlas and the two light textures per group. `--quick` overwrites the same files at lower quality. `--signs` redraws only the lettering, within a second, as long as no sign changes its size or number. A full bake takes about 40 minutes. Do not run two bakes together. Run the full bake before committing generated files. For a smaller visual check, replace `all` with `hall,fika,gates,stairs4,tiersup,club,remotely,pool,terrace`. The standalone views omit the game UI and people.

For a public-build check, use a separate output directory. Never serve a private build as a public one.

```sh
PUBLIC=1 npx vite build --outDir work/norrsken/public-check
node tools/open-check.mjs work/norrsken/public-check
```
