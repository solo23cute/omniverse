# Puffle Fix — back to Solo's puffle design

**Branch:** `feat/armyverse-puffle-fix` off `feat/armyverse-realism-pass`
(`a515adde`) · **PR:** do-not-merge, for Solo's screenshot review.

Solo's verdict on the realism-pass puffle: it "doesn't look like actual"
puffles — the puffles from Puffle Rush / Candy Rush. It had drifted into
a generic fuzz-ball. This pass rebuilds `godot/scripts/puffle.gd` to the
established design: the Puffle Rush 3D puffle as built in the Super Bear
Rush proof (`course.gd::_make_puffle_visual`), cross-checked against
the Puffle Rush face texture (`puffle_face.png`) and the SpriteHollow
collection sheet.

## Differences found (old Armyverse puffle vs the real design)

| Part | Was (realism pass) | The design |
| --- | --- | --- |
| Ears | Cat-like cone ears with pink inners | **No ears at all** |
| Eyes | Big glossy anime eyes: white ball + violet iris + pupil + catchlight, clearcoat | Small white ball + plain near-black **oval pupil** + one tiny highlight dot low in the pupil (the face texture); no coloured iris |
| Mouth area | Two white fangs + pink blush cheeks | Neither exists on a puffle |
| Tuft | Three fur balls in the body colour | Three **tapered spikes** in a contrasting tuft colour |
| Belly | Lightened body colour | **Pale cream** patch, low on the front, every type |
| Body | Sphere r 0.30, scale (1, 0.94, 0.96), hovering on two oval feet | Squashed sphere, scale **(1, 0.88, 1)**, **no feet** — the body rests on the ground |
| Surface | Fresnel fuzz shell over a grained coat → generic fuzz-ball silhouette | Clean silhouette; detail is a fine coat grain only |

## What changed

- `godot/scripts/puffle.gd` — rebuilt to the table above.
  `build()` now takes a per-type `tuft_col` beside `body_col`
  (SpriteHollow palettes carry both; the violet showcase puffle wears
  the classic yellow tuft). Idle life (breathing, blinking, hops,
  look-around) and the pet behaviour hooks are untouched.
- `godot/scripts/main.gd` — capture only: a `--puffle-fix` capture flag
  with the two review shots (no gameplay changes).

Puffles stay Solo's alien creatures — their own design, rendered with
real detail — not Earth animals and not a generic plush ball.

## Verification

- Headless smoke (Godot 4.4.1): zero script errors; all standard checks
  true (49 districts, 784 doors, El + subway rides, events, showcase
  `puffle=true`).
- Captures in `~/workspace/armyverse-screenshots/puffle-fix/`:
  `puffle-closeup-844x390.png` (the realism R6 framing, head-to-head)
  and `puffle-with-ciro-844x390.png` (scale beside the twins).
