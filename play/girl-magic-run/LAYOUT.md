# Girl magic run — art pack

Pack path: `/workspace/isabel-art/girl-magic-run/`  
Art pack only (Hammer “Correct start” ~10:55 PM HKT Tue 15 Dec 2026). **Not** tip go. **Not** merge go. Live Gallery untouched.

## Design

1. **Side-scroller** like Metal Slug: the girl runs and jumps left→right. Landscape **1920×1080**.
2. She fires **soft crayon magic** (sparkle / star / round puff) — **not** a gun, bullet, or blood.
3. Player is a **girl**, not a dragon. Pick one of five Gallery Characters girls (same pattern as Air and water balls dragon pick).
4. Empty side-scroller **background** + **RGBA cutouts** for all five run + jump poses + magic + enemy. Code places the chosen girl.
5. Crayon / notebook look. **No painted words** on pick / play / jump / cover (CSS owns labels).

## Five girls (look locks)

| Slot | Id | Look lock | Native facing (run/jump cutouts) |
|------|-----|-----------|----------------------------------|
| 0 | Xiaolian | School look: hair bun, black dress, stick legs. **Not** dragon / mermaid / long-legs / tail. | right |
| 1 | Water sister | Rainbow form: pink hair + blue tips, rainbow wing-cape (incl. green), blue pants, pink shoes. Girl with legs. | right |
| 2 | Mermaid queen | Crown, long dark hair, small white wings, blue scaled **tail** (no human legs). Hop on tail. | right |
| 3 | Fairy queen | Short black hair, small crown, white wings, purple dress, purple shoes. | right |
| 4 | Xiaoshui | Long ponytail + blue tie, blue dress. Hand water/magic is magic, not a gun. | right |

Refs (copied, originals untouched): `refs/xiaolian.png`, `refs/water-sister.png`, `refs/mermaid-queen.png`, `refs/fairy-queen.png`, `refs/xiaoshui.png`, `refs/picked-five.png`.

One facing per cutout is enough; **code may mirror** if a level needs left-facing.

## Play field (1920×1080)

Horizontal corridor roughly **y ≈ 650–1020** (ground strip). Sky doodles above. Keep sprites clear of rock band at the very bottom.

### Suggested anchors (top-left of sprite) — play

Used in composed `stills/play-still.png` (example bake of **Xiaoshui** run + magic + enemy). Code should swap the girl cutout for the chosen character.

| Role | File | Approx top-left | Drawn size on still | Facing |
|------|------|-----------------|---------------------|--------|
| Girl (player) | `sprites/<id>-run.png` | `(220, 650)` | ~297×380 (Xiaoshui example) | right |
| Magic shot | `sprites/magic-shot.png` | `(507, 745)` | ~136×140 | n/a (radial) |
| Enemy | `sprites/enemy.png` | `(1480, 865)` | ~187×160 | forward cute blob |

Magic spawn: near the girl’s forward hand / mid torso, slightly ahead to the right. Scale girl cutouts so height ≈ **360–400** px on the 1080 playfield.

### Jump still

Composed `stills/jump-still.png` shows **Fairy queen** jump as the example. Code places the chosen `*-jump.png`.

| Role | File | Approx top-left | Drawn size | Facing |
|------|------|-----------------|------------|--------|
| Girl | `sprites/<id>-jump.png` | `(520, 300)` | ~184×360 (Fairy example) | right |

## Pick screen (`stills/pick-five.png`) — 1920×1080

No painted names/numbers. Five girls left→right: Xiaolian, Water sister, Mermaid queen, Fairy queen, Xiaoshui.

| Slot | Girl | Approx center (cx, cy) | Hit cell ~ |
|------|------|------------------------|------------|
| 0 | Xiaolian | (220, 560) | 320×700 |
| 1 | Water sister | (560, 560) | 320×700 |
| 2 | Mermaid queen | (960, 560) | 320×700 |
| 3 | Fairy queen | (1360, 560) | 320×700 |
| 4 | Xiaoshui | (1700, 560) | 320×700 |

Cutouts also usable alone as pick sprites.

## Cover

`stills/cover.png` — **288×288** RGB Demo card. Girl + magic on notebook side-scroller ground. No painted title.

## Ship files

### Sprites (RGBA cutouts)

| File | Size | Notes |
|------|------|-------|
| sprites/xiaolian-run.png | 284×420 | school look, face right |
| sprites/water-sister-run.png | 383×420 | rainbow cape (green kept), face right |
| sprites/mermaid-queen-run.png | 209×420 | tail, face right |
| sprites/fairy-queen-run.png | 300×420 | faces right |
| sprites/xiaoshui-run.png | 329×420 | face right |
| sprites/xiaolian-jump.png | 184×321 | face right; rebuilt so face, arms, legs are opaque white crayon skin |
| sprites/water-sister-jump.png | 414×419 | face right |
| sprites/mermaid-queen-jump.png | 248×420 | face right |
| sprites/fairy-queen-jump.png | 215×420 | face right |
| sprites/xiaoshui-jump.png | 312×420 | face right |
| sprites/magic-shot.png | 195×200 | soft sparkle orb + stars |
| sprites/enemy.png | 200×171 | cute teal blob, no weapons |

Alpha corners transparent. No exact magenta `(255,0,255)`. Fringe checks in `_work/fringe-*`.

### Stills (RGB)

| File | Size | Notes |
|------|------|-------|
| stills/bg-side-scroll.png | 1920×1080 | empty ground + sky, no characters |
| stills/pick-five.png | 1920×1080 | five girls, no painted labels |
| stills/play-still.png | 1920×1080 | **Xiaoshui** run + magic + enemy example |
| stills/jump-still.png | 1920×1080 | **Fairy queen** jump example |
| stills/cover.png | 288×288 | Demo card |

### Refs (reference only)

`refs/` — five source sheets + `picked-five.png` (SHA match of Gallery Characters assets at pack time).

### Review extras (not required ship)

`_work/previews/` — contact sheet of five run poses, fringe composites, dark-bg cutout previews.

## Code notes

- Place chosen `*-run.png` / `*-jump.png` on `bg-side-scroll.png` (or scroll a wider strip later).
- `play-still` / `jump-still` are **examples** only; do not bake one girl as the only playable art.
- Mirror cutouts when facing left is needed.
- Labels / HP / UI: CSS, not painted into these PNGs.

## Livelier play

Held tip on the accepted pack. Accepted girl cutouts, `enemy.png`, `magic-shot.png`, `cover.png`, and `pick-five.png` stay as they are. New pictures are byte copies.

The play field stays 1920×1080 and fits on the phone. `stills/bg-side-scroll-tile.png` is drawn twice side by side and the scroll wraps at 1920 px while she runs. Smiling teal blobs (`sprites/enemy.png`) come in from the right. Magic pops a blob with `sprites/blob-pop.png` and adds a sparkle. She jumps over a blob that gets close, and the Jump button still jumps.

| Girl | Magic file | Motion |
|------|------------|--------|
| Xiaolian | `sprites/magic-xiaolian-star.png` | Gold star, flies straight |
| Water sister | `sprites/magic-water-sister-puff.png` | Rainbow puff, floats in a wave |
| Mermaid queen | `sprites/magic-mermaid-queen-bubble.png` | Blue bubble, bigger and slower |
| Fairy queen | `sprites/magic-fairy-queen-sparkle.png` | Purple sparkle that splits into two |
| Xiaoshui | `sprites/magic-xiaoshui-sparkle.png` | Round pink sparkle, byte copy of `magic-shot.png` |

`sprites/blob-pop.png` is the pop. No guns, bullets, or blood. Labels stay in CSS.
