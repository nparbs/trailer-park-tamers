# Handoff

## v0.8 "Highway 9" (branch `v0.8-highway`, 2026-12-11)

### State
- **Live:** v0.7.0 (= main). Branch `v0.8-highway` (pushed, not merged, version not bumped, not shipped) adds the next region.
- `npm run typecheck`, `npm test` (287 tests) and `npm run build` pass. Built by three Sonnet agents split by file (data / art+audio / maps+scripts+balance) from one brief; the main session reviewed, fixed the text and retuned ACE.
- **To release:** merge, `npm run ship -- minor`. Saves need nothing new: old saves just see the landfill exit open if they already beat Duke.

### What's in it
| Area | What | Where |
| --- | --- | --- |
| Landfill exit | The top of the landfill opens at x 25-26 to HIGHWAY 9. Two dozer guys (`dz_a`, `dz_b`, script `dozer`) block it until `badge3`. Duke's after-fight lines now say the road is open; the "as far as the map goes" line moved to ACE | `maps.ts` landfill, `after_duke` |
| HIGHWAY 9 | 30x34 route, music `highway`: billboard for Billboard Barry, fireworks stand, a raccoon-driven station wagon, two ledges, a hand-truck nook and a bolt-cutter nook. Trainers SKIP (hitchhiker), BRO. ELMO (preacher), BOOM-BOOM (fireworks), GREG (tourist), Lv 21-23 | `maps.ts` highway |
| THE MOTEL STRIP | 32x26, music `strip`: SLEEP-EZ motel (roof `$`, doors `@`, office `)`, neon sign `?`), parking lot, BIG RIG PLAZA with diesel pumps `` ` `` and semis `< >`, and the fenced **pool deck** (`/` floor, `enc2` with NORA at night, BOB and CARTKING rare). Trainers ROY, TRENT, CUBES, Lv 22-23 | `maps.ts` strip |
| Bouncer | Stands in the only gap into the pool deck. Without the FAKE ID he refuses; with it he reads "Gerald"'s ID aloud, steps back, is removed and `bouncer_pool` is set | script `bouncer` |
| SLEEP-EZ OFFICE | Night clerk heals and sets the respawn | `motel`, script `motel_desk` |
| BIG RIG PLAZA | Shop (TAPE, VAN, healing, PILLS, DEFIB, FLASK, SCRATCHER, SHIV) at the front; the back-room card game: LUCKY, LEROY, MURRAY (Lv 24-25), then **ACE** (CARD SHARK, SLICK: Three-Card Marv 27, Catalytic Carl 28, Shuffle Shirley 28, High Roller Shirley 30), badge **LOADED DICE** (`badge4`) and the **FAKE ID** | `truckstop`, scripts `truckstop_shop`, `after_ace` |
| Drifters | 11 new (81 total): GUS→BIGRIG at 30, THUMBS, SHIRLEY→ROLLER at 30, FREDDY, BARRY, NORA, RON, WANDA, IKE | end of `species.ts` |
| Moves | 12 new: JACKKNIFE, AIR_HORN, DIESEL_FUMES, CARD_TRICK, ALL_IN, CALL_NOW, ROMAN_CANDLE, PEP_PILLS, ROADKILL, ICE_BUCKET, NO_VACANCY, HITCH_A_RIDE | `moves.ts` |
| Art + music | 8 outdoor tiles (`$ @ ) ? / < > \``, the last free ASCII chars: next region needs non-ASCII chars or a legend split), 8 people looks (trucker, trucker2, ace, nightclerk, hitcher, tourist, dealer, bouncer), tracks `highway` (G mixolydian, 118 bpm) and `strip` (B-flat lounge, 84 bpm) | `tiles.ts`, `people.ts`, `sound.ts` |

### Balance (`npm run balance`, 300 runs per starter, first-try wins)
- ACE: light 38%, normal 47%, heavy 59% (Duke is 46/47/49). By starter on heavy: WILLIE 21%, AMOS 91%, PETE 65%. The agent's first team (5 drifters up to Lv 31) gave WILLIE 8% and PETE 94%; Catalytic Carl (resists CHEM) evens PETE out. **WILLIE's line is weakest against ACE** (and was at Duke, ~43%): if players on WILLIE stall, give BILL a mid-level non-BOOZE move or drop ACE a level.
- Route/strip/lounge trainers 67-100% on heavy; CUBES (67%), MURRAY (75%), GREG and TRENT (80%) are the hard ones, mostly for WILLIE.
- The sim's lead is about Lv 30 after Duke and Lv 35 after ACE, higher than the Lv 24 the brief assumed.

### How it was checked
- Headless Chrome with real key presses (scratch script, not committed): the dozer crew blocks the exit before `badge3` and talks; with `badge3` walking north lands on HIGHWAY 9 (13,31); the bouncer refuses without the ID, and with it steps aside, sets the flag and the pool deck is walkable; motel office and ACE's room look right; ACE's intro plays. Whole-map overview shots of all four maps; phone shots at 360x640 and 640x360. No console errors.
- New music rendered offline with `renderTrackWav`: peaks 9-11k, in line with `bottoms`/`freight`/`dump` (one render showed a 22k peak that didn't repeat; probably a noise-drum fluke).
- Text reviewed for the tone rules; three innuendo lines from the agents were rewritten (hourly motel rates, a mud-flap lady, a bunk curtain).

### Not checked
- Nobody has played it or heard the two tracks. ACE's battle past the intro, the shop purchase, the motel heal animation, the nook items and the night-only encounters were not clicked through.
- Multiplayer presence on the new maps (the server imports MAPS, so it should just work).

## Older: v0.7 finish (branch `v0.7-finish`)

### State
- v0.6.0 is live. `main` has v0.7 slice 1 (bridge, rail yard, landfill, DUKE, 12 drifters), unshipped.
- Branch `v0.7-finish` (pushed, cut from main) finishes the open v0.7 items. Not merged, version not bumped, not shipped.
- `npm run typecheck`, `npm test` (247 tests) and `npm run build` pass.

## What changed
- **Balance**: `scripts/balance.ts` now plays rail yard, tower, landfill and salvage fights (Vern, Rae, Choo-Choo, Slim, BUCK, Maureen, Earl, Tucker, Mags, Rocco, Dottie, DUKE) and the new rival 3, with heals and shop stops between.
  - Duke first-try wins (light/normal/heavy rows, all starters): before 7% / 7% / 8% (team 22/23/23/26, ~10 tries on average). After 45% / 45% / 48% (team Hazel 19, Cliff 20, Cart King 20, Bob 22, ~2.7 tries). By starter on heavy: WILLIE 41%, AMOS 76%, PETE 27%.
  - Other new fights (heavy): Vern 99, Rae 95, Choo-Choo 100, Slim ~96, BUCK 100, Maureen 100, Earl ~99, Tucker 95, Mags 91, Rocco 81, Dottie 84. BUCK and the early yard fights are trivial because the sim's lead is over Lv 24 by then; left alone.
  - Rival 3 (Hal 17, Tia 17, evolved starter 20): about 50% on the heavy row.
- **Music**: new tracks `freight` (rail yard, D dorian, chugging rhythm, harmonica-ish lead) and `dump` (landfill, C# phrygian, heavy and sour, a reversing-truck beeper). Both in `src/audio/sound.ts`, set as the maps' music.
- **Rival fight #3**: `rival3` script and NPC/trigger in the rail yard (after Sal), `rival3Team` in maps.ts, reward 900 and 3 DUCT TAPE. Shared `rivalApproach` / `rivalLeaves` helpers also used by rival 2.
- **Grimsby nook**: a hand-truck dumpster at the south edge of Grimsby (x26, y23) hides a fenced-off clearing with DEFIB and CASSEROLE.
- **Bug fixed**: in the rail yard the bum NPC stood on the only tile you could use to reach the nook's dumpster. Moved him; `tests/maps.test.ts` now fails if a dumpster on wheels has fewer than two open sides.

## What was checked, and how
- Headless Chrome (playwright, fresh dev server on :5201, jumping straight to maps with `window.tpt`): screenshots of the bridge, rail yard (tracks, boxcars, hobo jungle, tents, fire barrel), switch tower, boxcar menu, landfill (mounds, vents, office, nook), Duke's Salvage, Duke's intro and first battle screens, OLD SPIKE's tutor text, rail yard and Grimsby nooks (hand truck rolled the dumpster away), rival 3 walking up. Sizes: 960x640 desktop, 640x360, 360x640 (touch, with the pad). No console errors besides one 404 (favicon-style, not investigated).
- Music rendered offline through `renderTrackWav`: both new tracks produce sound at similar levels to `bottoms` (peak 10-12k of 32k). Track loop lengths are aligned (64 steps).
- Text: dialogue auto-pages, and no new species or trainer name is longer than existing ones, so no new overflow cases.

## Not checked
- Nobody has played it start to finish, and nobody has listened to the new tracks (only rendered and measured them). Feel, difficulty by hand and real phones are untested.
- The rail yard lamppost sits on a pale concrete pad on the gravel (the lamp tile always draws a sidewalk). Looks like a pad, not broken; left as is.
- Full boxcar ride between stops, the hand-truck nook items in the landfill, and Duke's later battle turns were not clicked through.
- Multiplayer, saves with the new flags (`rival3`) over the server.

## Next
- Ship when ready: bump the version, `npm run ship`.
- Remaining v0.7 items: motel strip and truck stop, downtown and projects, bosses 4-8.
