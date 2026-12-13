# Air and water balls — SIX-DRAGON pack

Pack path: `/workspace/isabel-art/air-water-balls-six/`  
Art start only (Hammer “Yes build with these 6” ~14:17 HKT Sun 13 Dec 2026). **Not** tip go. **Not** merge go. Live Gallery untouched.

## Design

1. **Pick** one of six dragons as the player; one of the other five is the opponent.
2. **Arena** is bigger than the old 720×1280 fight: **1080×1920** RGB lined notebook paper (1.5×), empty of dragons, phone portrait. Same pastel wash + horizontal blue lines as aim `arena-empty`.
3. Player **drags** to move and aim the chosen dragon, **releases** to shoot a kid-safe round ball.
4. Opponent **moves on its own** and can shoot back (also a round ball).
5. A hit goes to **yes we win**, then **rest**.

### Win / rest decision (pair-neutral)

Aim pack `03-yes-we-win.png` / `04-rest.png` bake the **air + water** pair (plus teddy / small friends). They **cannot** show an arbitrary chosen pair.

This pack ships **pair-neutral** backgrounds:

- `stills/win-neutral.png` — lined-notebook crayon celebration (confetti / streamers), **no dragons**
- `stills/rest-neutral.png` — rest mood (clouds, Zz, pillow/blanket doodles), **no dragons**

Code places the chosen player and opponent cutouts on these stills.  
**Do not** make 15 or 30 pair stills.  
Old air+water win/rest are copied to `refs/` **as reference only**, not as ship win/rest for arbitrary pairs.

## Facing

| Dragon | Native facing | Notes |
|--------|---------------|-------|
| air | right | Prefer as player-left facing right |
| water | left | Prefer as opponent-right facing left |
| blue-princess | left (cape stand) | Code may mirror |
| yellow-lightning | left (fly) | Code may mirror |
| pink-bunny | forward / slight left (wave) | Code may mirror |
| purple-fox | right (stand) | Code may mirror |

One facing per dragon is enough; **code may mirror** a sprite so the two face each other.

## Suggested start spots (arena 1080×1920)

Player (left) and opponent (right), mid-lower field:

| Role | Anchor (top-left of sprite) | Notes |
|------|-----------------------------|-------|
| Player | `(90, 900)` | Place chosen dragon cutout; scale ~1.0 |
| Opponent | `(700, 920)` | Place opponent cutout; mirror if needed |

Ball spawn: near the dragon’s snout / front; ball sprites are 192×192 RGBA.

## Pick screen (`stills/pick-six.png`) — 1080×1920

No painted titles, names, hearts, or HP (CSS owns labels).  
Six cutouts in 2 columns × 3 rows on lined paper.

| Slot | Dragon | Center (cx, cy) | Approx top-left |
|------|--------|-----------------|-----------------|
| 0 | air-dragon | (295, 460) | (90, 249) |
| 1 | water-dragon | (785, 460) | (596, 230) |
| 2 | blue-princess-dragon | (295, 980) | (109, 750) |
| 3 | yellow-lightning-dragon | (785, 980) | (580, 771) |
| 4 | pink-bunny-dragon | (295, 1500) | (141, 1270) |
| 5 | purple-fox-dragon | (785, 1500) | (619, 1270) |

Hit targets ≈ cell ~430×480. Cutouts also usable alone as pick sprites.

## Win / rest placement (neutral stills 1080×1920)

Suggested lower-third pair placement (code may tune):

| Role | Approx top-left | Scale |
|------|-----------------|-------|
| Player (left) | `(180, 1100)` win / `(200, 1200)` rest | ~0.85–0.9 |
| Opponent (right) | `(580, 1120)` win / `(600, 1220)` rest | ~0.85–0.9 |

Mirror opponent if both face the same way. Keep clear of confetti (win top) and pillow doodle (rest bottom).

## Ship files

### Sprites (RGBA cutouts + balls)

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

### Stills

| File | Size | Mode | SHA256 |
|------|------|------|--------|
| stills/arena-empty.png | 1080×1920 | RGB | `c454758e66c6140fd850d187696652aa2e256da8ebee020954759e1fdc6cb11c` |
| stills/pick-six.png | 1080×1920 | RGB | `25f593d6208930ea18641209ce21d66a0ba286a83e2f7d17f97a6bfe178c3067` |
| stills/win-neutral.png | 1080×1920 | RGB | `ab2fee162887a18a1a79aba26f9813b2b34d2628cbd8b71208b9d925f807f017` |
| stills/rest-neutral.png | 1080×1920 | RGB | `9256215c1babadea2751eaa19b471e68bacc4cd8cd675aa2bf62b16e6d59b790` |

### Refs (not ship gameplay)

| File | Note |
|------|------|
| refs/03-yes-we-win-air-water.png | Aim win; air+water baked; reference only |
| refs/04-rest-air-water.png | Aim rest; air+water baked; reference only |

## Copy matches (from aim pack)

- `air-dragon.png` / `water-dragon.png` / `air-ball.png` / `water-ball.png` — **SHA MATCH** aim pack, copied unchanged.
- Picnic four: cut from `dragon-ville-picnic/characters/*` pose sheets (cape / fly / wave / stand). Labels, 公主, egg, basket, blanket, apple removed. Borders transparent.

## Play flow (for code)

1. Show `pick-six` → player taps one dragon; opponent = another of the five (random or second tap).
2. Show `arena-empty`; place player + opponent cutouts at start spots; attach matching `*-ball.png`.
3. Drag player dragon to move/aim; on release, shoot round ball toward aim vector.
4. Opponent AI moves and may shoot its ball back.
5. On hit → `win-neutral` + place both cutouts → then `rest-neutral` + place both cutouts.

## Style / cast

Isabel crayon notebook. Not Cat Kingdom cats, Water City sisters, Queen/Pond mermaids. No Isabel, no Maisie.  
Pink bunny keeps long ears + small dragon tail. Purple fox keeps pointed ears + fox tail.

## Leftovers

- Air dragon: tall horn **plus** a smaller point beside it (known, from aim cutout).
- Blue princess cutout uses **cape** pose (not throw/roar).
- Rest-neutral includes pillow/blanket doodles at bottom (no dragons).

## Magenta

Exact RGB(255,0,255) count on all ship files: **0** (including under transparent pixels).
