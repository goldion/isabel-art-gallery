# Air and water balls — WIDE pack

Pack path: `/workspace/isabel-art/air-water-balls-wide/`  
Art start only (CTO relay: Hammer confirmed next pack ~14:24 HKT Tue 15 Dec 2026). **Not** tip go. **Not** merge go. Live Gallery untouched.

## Design

1. **Arena** is wider than tall: **1920×1080** RGB. More room left↔right than the six-pack 1080×1920 fight.
2. Each dragon has **3 HP**. Each hit takes **1 HP**. At **0** that dragon is defeated.
3. Opponent reaches 0 → player wins (`win-neutral`). Player reaches 0 → **Try again** (`try-again`), both dragons return to start spots.
4. **Six** empty arena backgrounds (one per match feel), crayon notebook kinship, clearly different scenes.
5. Six dragons + matching round balls copied **unchanged** from `air-water-balls-six` (**SHA MATCH**).
6. Pick screen stays six-dragon pick (portrait **1080×1920**, copied unchanged).
7. Win / rest stay **pair-neutral** (no baked dragons), refit to **1920×1080**.
8. Kid-safe **round balls** only. No guns.

## Facing (from six pack)

| Dragon | Native facing | Notes |
|--------|---------------|-------|
| air | right | Prefer as player-left facing right |
| water | left | Prefer as opponent-right facing left |
| blue-princess | left (cape stand) | Code may mirror |
| yellow-lightning | left (fly) | Code may mirror |
| pink-bunny | forward / slight left (wave) | Code may mirror |
| purple-fox | right (stand) | Code may mirror |

One facing per dragon is enough; **code may mirror** so the two face each other.

## Start spots (arena 1920×1080)

Player (left) and opponent (right), mid-lower field. Anchors are **top-left of sprite** at scale ~1.15 (native cutout sizes vary):

| Role | Anchor (top-left) | Notes |
|------|-------------------|-------|
| Player | `(140, 620)` | Chosen dragon; scale ~1.15 |
| Opponent | `(1480, 640)` | Opponent cutout; mirror if needed |

Ball spawn: near the dragon’s snout / front; ball sprites are 192×192 RGBA (scale ~0.55 in fight if needed).

Horizontal play corridor roughly y≈560–1000; keep clear of sky doodles on scenic BGs.

## HP marker

Small 3-pip crayon circles (filled = remaining HP; hollow outline = lost).

| State | File | Size | Placement |
|-------|------|------|-----------|
| 3 HP | `sprites/hp-3.png` | 168×56 RGBA | Above dragon, centered on sprite |
| 2 HP | `sprites/hp-2.png` | 168×56 RGBA | Same |
| 1 HP | `sprites/hp-1.png` | 168×56 RGBA | Same |
| 0 HP | `sprites/hp-0.png` | 168×56 RGBA | Same (defeated) |
| Sheet | `sprites/hp-sheet.png` | 200×260 RGBA | Optional; rows = 3,2,1,0 stacked |

Suggested HP top-left: player `(player_x + sprite_w/2 - 84, player_y - 60)`; opponent likewise.  
Pips are crayon marks — **not** guns or weapon icons. Code swaps the four PNG states.

## Try again flow

1. Player HP hits 0 → show `stills/try-again.png` (1920×1080, words **"Try again"** in crayon, pair-neutral, no baked dragons).
2. Code may place both cutouts on the lower field (same anchors as fight, or slightly lower).
3. On continue / tap → both dragons return to **start spots** on the chosen arena BG with HP reset to 3.

## Six arena backgrounds (all 1920×1080 RGB)

| File | Match feel |
|------|------------|
| `stills/bg-lined-rainbow.png` | Lined notebook + soft rainbow wash (kinship base) |
| `stills/bg-sunny-meadow.png` | Sun + grass meadow |
| `stills/bg-sky-clouds.png` | Day sky + fluffy clouds over lined paper |
| `stills/bg-ocean-waves.png` | Ocean waves / water under sky |
| `stills/bg-night-stars.png` | Night wash + moon + stars |
| `stills/bg-flower-garden.png` | Garden flowers along bottom |

Empty of dragons. Code picks one BG per match (e.g. by pair or random).

## Pick screen

`stills/pick-six.png` — **1080×1920** portrait (copied SHA MATCH from six pack; landscape refit not required).  
Six cutouts in 2×3 grid; see six-pack LAYOUT for slot centers. CSS owns labels.

## Win / rest placement (neutral stills 1920×1080)

Pair-neutral; code places cutouts. Suggested lower-third:

| Role | Win approx top-left | Rest approx top-left | Scale |
|------|---------------------|----------------------|-------|
| Player (left) | `(420, 620)` | `(440, 640)` | ~0.9–1.0 |
| Opponent (right) | `(1180, 640)` | `(1200, 660)` | ~0.9–1.0 |

Mirror opponent if both face the same way. Keep clear of confetti (win top) and pillow doodle (rest bottom).

## Ship files

### Sprites (RGBA) — dragons/balls SHA MATCH six pack

| File | Size | Mode | SHA256 |
|------|------|------|--------|
| sprites/air-dragon.png | 332×342 | RGBA | `eff129d20d87a42b52a08e00aacc956e0c98726de92c1ea4ac9fc5860cc4b8d5` |
| sprites/water-dragon.png | 268×326 | RGBA | `70f64682765aa7b1356ae403c3852bf19e5c95a2dbfb3ba45de167afe306cd6d` |
| sprites/blue-princess-dragon.png | 291×360 | RGBA | `4d711247386276113b733c25553e27667c72f7ecf1f50c549c6903954d9861e7` |
| sprites/yellow-lightning-dragon.png | 353×360 | RGBA | `2e827691a7b5528812a1f04f9d3bdacbe56e169e78c93e79ad40115fab7f7ca0` |
| sprites/pink-bunny-dragon.png | 242×360 | RGBA | `3fc03fa76e82631a3f4322f5089819e64a713538947db74eea7b6f96321d5f75` |
| sprites/purple-fox-dragon.png | 260×360 | RGBA | `3db5ae087f30dfa4047c320eb79de730274d250c3a4bdb8d7c12421e5d46d811` |
| sprites/air-ball.png | 192×192 | RGBA | `e7609d126e321b0ef94837b9e1149a4a3eb40d8586c8b000cd44843b025cc1bb` |
| sprites/water-ball.png | 192×192 | RGBA | `e332f4a7d8406e5a2070977c715203c8c685d57fc58671230f0ad643f24676c5` |
| sprites/blue-princess-ball.png | 192×192 | RGBA | `2593a4510a2847e07836e398c968b86e08b2e8a4677640ac3d2e2e7611887483` |
| sprites/yellow-lightning-ball.png | 192×192 | RGBA | `d85f503d8607c5f1205ef5715784b0ba1baa3dbd51a0430e59ccc18b6baf65c1` |
| sprites/pink-bunny-ball.png | 192×192 | RGBA | `797166cfd97e9565bf1d5afe97d2e70451ff9e43f83860af1b705d00c3581667` |
| sprites/purple-fox-ball.png | 192×192 | RGBA | `56cf2c8d56c082685e21708b9b27e833aba5a81ba9b3fb11eeaaaeeb57ead25d` |
| sprites/hp-3.png | 168×56 | RGBA | `e2965e21799a495d33c65ee3e3bfe2d01fd9532470d81498d707b52f1d5c84bf` |
| sprites/hp-2.png | 168×56 | RGBA | `be30819e963dffcab58dc115f359ab06663260f8da6f294dc0f606757fc63da4` |
| sprites/hp-1.png | 168×56 | RGBA | `1e0516d48931456f593a0e38af673fe69097529d70aecbcfeec2da7681501399` |
| sprites/hp-0.png | 168×56 | RGBA | `02d97a65383a6274718d1fcfe6aa085d83a50f35fe1793063b6b1e9de75b536f` |
| sprites/hp-sheet.png | 200×260 | RGBA | `9a638282378820715d9d76f2d7c1555edbfb2f43f087fa71142d5a727f415afe` |

### Stills

| File | Size | Mode | SHA256 |
|------|------|------|--------|
| stills/bg-lined-rainbow.png | 1920×1080 | RGB | `a812e0f1fa296a1c5b0503569eb3c746c1b9cfd5411942f57c5b5d57d1f6edf2` |
| stills/bg-sunny-meadow.png | 1920×1080 | RGB | `204fad60e0fb2ce4fe63433d27c06a188a754b2d926d840fffc49ec6401231b4` |
| stills/bg-sky-clouds.png | 1920×1080 | RGB | `2feb08c4318ca022845c35c8165ccc0267c90e94a49de75d5cc1aa53a17e3ba0` |
| stills/bg-ocean-waves.png | 1920×1080 | RGB | `08251800dd635ad9b6774d28a4a26e25618aee774b9b0ea0fadf939cd083cb50` |
| stills/bg-night-stars.png | 1920×1080 | RGB | `36f21c2c0199069890a0aef8dc82c8f3f50bbc3243b6123eef521e825da13258` |
| stills/bg-flower-garden.png | 1920×1080 | RGB | `4e6148502c625ecc3a327da2918de8c6d5b77f828b3cd3d6a9c94cbf5a915d1d` |
| stills/try-again.png | 1920×1080 | RGB | `fedacb8fb775616c770dae76bc40bfb9b8a1ffd518b9e0602386f699c922bf8c` |
| stills/win-neutral.png | 1920×1080 | RGB | `dace3d2edf43b76a802c47183b127b8dd40f07e9c48f51c163b879b8be6c6a5a` |
| stills/rest-neutral.png | 1920×1080 | RGB | `a8d48644e7e605114916e817ee98b54ba65a8f590a6ed1d9edd39ac4fc279b10` |
| stills/pick-six.png | 1080×1920 | RGB | `25f593d6208930ea18641209ce21d66a0ba286a83e2f7d17f97a6bfe178c3067` |

## Play flow (for code)

1. Show `pick-six` → player picks one dragon; opponent = another of the five.
2. Pick one of the six `bg-*.png` arenas; place player + opponent at start spots; attach matching `*-ball.png`; show `hp-3` above each.
3. Drag player to move/aim; release to shoot round ball. Opponent AI moves and may shoot back.
4. On hit → decrement that dragon’s HP sprite (3→2→1→0).
5. Opponent HP 0 → `win-neutral` + place both cutouts → then `rest-neutral`.
6. Player HP 0 → `try-again` → reset both to start with HP 3.

## Style / cast

Isabel crayon notebook. Not Cat Kingdom cats. No Isabel, no Maisie.  
Pink bunny keeps long ears + small dragon tail. Purple fox keeps pointed ears + fox tail.  
No guns. Round balls only.

## Leftovers

- Pick screen remains **portrait** 1080×1920 (six-pack copy); fight/win/rest/try-again/BGs are landscape 1920×1080.
- Air dragon: tall horn plus smaller point beside it (known, from aim/six cutout).
- Blue princess cutout uses **cape** pose.
- `_work/` holds generation scratch and sibling SHA logs (not ship gameplay).

## Magenta

Exact RGB(255,0,255) count on all ship files: **0** (including under transparent pixels).
