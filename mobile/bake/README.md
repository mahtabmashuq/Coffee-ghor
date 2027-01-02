# How the pictures are made

Every picture in `assets/art` is a 3D scene written in Python, rendered with Blender Cycles and then graded like film. There is no drawing program and no stock photograph in between. To change a picture, change its scene and render it again. Never retouch the finished file.

What a picture must show, its size, its weight and the room it leaves for words are in [DESIGN.md](../DESIGN.md), under Pictures. Read the step in `src/core/steps.ts` first.

## What makes what

| Pictures | Folder | Render | Finish and put in the app |
|---|---|---|---|
| Studio `scene-*` | `studio-steps` | `steps.py`, with the scenes in `steps.py`, `sets.py`, `sets2.py`, `sets3.py` | `finish.py` |
| Studio `scene-brew`, `scene-brew-end`, `brew-00` to `brew-23`, `art.json` | `studio-steps` | `steps.py brew` with a level from 0 to 1 | `brewfin.py` |
| Studio `home-*`, `recipe-*`, `cup-*`, `finish-*`, `ing-*`, `pantry`, `learn`, `level` | `studio-drinks/bake` | `stage.py`, and `stage_n.py` for `cup-*` (lit for the dark shelf), with the drinks in `kit.py` | `finish.py` |
| Studio `grain` | `studio-drinks/bake` | none | `finish.py grain` |
| Ember `scene-*` | `ember-steps/bake` | `scenes.py` | `done.py` |
| Ember `scene-brew`, `scene-brew-end`, `brew-00` to `brew-23` | `ember-steps/bake` | `brewseq.py` | `brewout.py` |
| Ember `home-*`, `recipe-*`, `cup-*` | `ember-drinks/bake` | `sets.py`, with the drinks in `cups.py` | `final.py` |
| Ember `finish-*`, `ing-*`, `pantry`, `learn`, `level` | `ember-drinks/bake` | `still.py` | `final.py` |
| Ember `grain` | `ember-drinks/bake` | none | `tile.py` |

Ember's stove pictures get one more step at the very end, on the finished WebP files: `python ember-steps/bake/flame.py <folder>` gives the flames the colours of a flame. Without it they are cream points that look like teeth.

The rest of each folder:

- Studio: `lib.py` (Blender, camera, light), `color.py` and `film.py` (the film look and its grain), `objects.py` (pot, kettle, jug), `compose.py`. `latteart.py` draws the hearts and leaves in the foam as small images, which `kit.py` reads.
- Ember: `lib.py`, `pot.py`, `grade.py` (the film look and its grain), `assets.py`.
- To look at work: `strip.py`, `grid.py`, `sheet2.py`, `look.py`, and the `.sh` files, which are shortcuts for the commands below.

**Not in this folder:** the scripts for `badge-*`, `size-*`, and for `studio-foot`, `studio-shelf`, `ember-band` and `noise` in `assets/look`. The two Studio sweeps come from the `band` jobs in `compose.py` (`foot-day`, `shelf-day`). For the others only the pictures are kept.

If a script here makes something different from the picture in the app, the script was changed after it was copied here. Trust the picture.

## Tools

| | Studio | Ember |
|---|---|---|
| Python | 3.13 | 3.13 |
| `bpy` (Blender as a Python package) | 5.3.1 | 5.3.1 |
| Pillow | 13.0.0 | 13.0.0 |
| numpy | 2.6.0 | 2.5.3 |
| scipy | only for `brewfin.py` | 1.18.1 |

Blender itself is not needed. The two looks were made with two sets of packages, about 1.1 GB each. One set with scipy in it should do for both, but that has not been tried. Everything runs on the processor, without a graphics card.

```bash
python3.13 -m venv ~/coffee-venv
~/coffee-venv/bin/pip install bpy==5.3.1 pillow numpy scipy
```

## Render one picture again

Work in a copy, because raw renders are large and must not end up in git. The scripts expect these folders and do not make them:

```bash
cp -r bake ~/coffee-bake
cd ~/coffee-bake
mkdir -p studio-steps/raw studio-steps/wip studio-drinks/raw studio-drinks/wip studio-drinks/out
mkdir -p ember-steps/raw ember-steps/prev ember-drinks/raw ember-drinks/prev
```

The scripts that finish a picture write straight into the app. Their path is `/home/user/Coffee-ghor/mobile/assets/art/<look>/`, near the top of `finish.py`, `done.py` and `final.py`, and in `sheet2.py`. If your copy of the app is elsewhere, change it there. The `.sh` files also name a Python that exists only on the machine they were written on.

`python` below is the one from the venv. Always run a script from its own folder.

**Studio, a step.** A key, a scale, samples, and `end` for the end picture. A scale up to 1.4 also saves a quick look in `wip`.

```bash
cd ~/coffee-bake/studio-steps
python steps.py froth 1 12          # try it: wip/froth.png
python steps.py froth 1.5 48        # raw/froth.npy
python steps.py froth 1.5 48 end    # raw/froth-end.npy
python finish.py froth froth-end    # scene-froth.webp, scene-froth-end.webp
```

**Studio, the rising coffee.** The empty and the full pot are whole pictures. The 22 levels between them are only the part that changes, given by `brew.border`.

```bash
python steps.py brew 1.6 72 0
python steps.py brew 1.6 72 1
for i in $(seq 1 22); do
  BORDER=$(cat brew.border) python steps.py brew 1.6 40 $(python3 -c "print('%.4f' % ($i/23))")
done
python brewfin.py                   # also writes the place of the levels to art.json
```

**Studio, a drink or a thing.** A set, a scale, samples, names. Under 1.4 it is a trial, and its files start with `p-`.

```bash
cd ~/coffee-bake/studio-drinks/bake
python latteart.py                  # once, for the drinks with a pattern in the foam
python stage.py home 1.5 34 latte
python stage.py recipe 1.5 32 latte
python stage.py cup 2.4 30 latte    # makes three raw files, and once cup-plate, which every cup shares
python stage.py finish 1.5 32 foam
python finish.py home-latte recipe-latte cup-latte finish-foam
```

`ing` works the same way, such as `python stage.py ing 1.5 32 milk` and `python finish.py ing-milk`. `pantry`, `learn` and `level` are each a set of their own and still want a name: `python stage.py pantry 1.5 32 pantry`, then `python finish.py pantry`. The first line of `stage.py` speaks of a set called `wide`. There is none.

**Ember, a step.** Keys, width in pixels, samples. End pictures have their own key, such as `froth-end`.

```bash
cd ~/coffee-bake/ember-steps/bake
python scenes.py froth,froth-end 780 18
python done.py froth froth-end
python brewseq.py 780 14 ''         # all levels. It skips what is there: AGAIN=1 does them again
python brewout.py
```

`OUT=../prev/` before `done.py` or `brewout.py` writes there instead of into the app.

**Ember, a drink or a thing.** `FQ` is the size, where 1 is two pixels to a point. `SPP` is the samples.

```bash
cd ~/coffee-bake/ember-drinks/bake
FQ=.6 SPP=18 python sets.py home:latte recipe:latte
Q=1 SPP=26 python sets.py cup:latte
FQ=.75 SPP=18 python still.py finish:foam page:pantry
Q=1 FI=1.5 SPP=36 python still.py ing:milk
python final.py home-latte recipe-latte cup-latte finish-foam pantry ing-milk
```

Afterwards, in `mobile`:

```bash
node scripts/art.mjs
```

Then look at the picture in the app, in place, with its words on it.

## How long it takes

Measured on 4 shared processor cores while other renders were running. A free computer is faster.

| | One picture |
|---|---|
| A trial at small size | 4 to 40 seconds |
| Studio step | 1.5 to 3 minutes |
| Studio home | about 4 minutes |
| Studio finish | about 2.5 minutes |
| Studio cup | 45 seconds |
| Ember step | 1.5 to 3 minutes |
| Ember home or recipe | 1 to 4 minutes |
| Ember cup | 1 to 2.5 minutes |
| Ember ingredient | 10 seconds |
| One brew level | 25 to 65 seconds, times 24 for each look |

Finishing a picture takes seconds. All pictures of one look take about three to four hours. Render one at a time.

## Rules for a render

- Grain is painted in last, at 3 pixels to a point, and never resized afterwards. Render smaller if you must, but finish at full size.
- All levels of the coffee share one camera, one light and one grain. Otherwise the picture flickers as the coffee rises. A change to the brew scene means all 24 again.
- An `-end` picture has the same camera and the same things in the same places as its first picture. Only what the timer changes may differ.
- Large pictures end in the page colour: `#F6E8D1` in Studio, `#0B0403` in Ember. On steps, the app adds the last 60 points itself.

## What `scripts/art.mjs` checks

`node scripts/art.mjs` reads `assets/art/<look>` and writes `src/look/art.gen.ts`, the list the app uses. It also copies the grain to `assets/look`. On the way it:

- lists pictures that are **missing**, and borrows a neighbour from the same look. End pictures, brew levels and ingredients are left out instead
- lists pictures that are **heavy**: more than 5% over the limit for their kind
- warns of a file with a name it does not know, and of one that is only half written
- uses the brew levels only when all 24 are there and `art.json` says where they go
- notes the size of a picture whose proportions are not the usual ones, so the app does not stretch it
- stops when a look has no `grain.webp`

`node scripts/art.mjs --strict` does the same, and fails while a picture is missing or one look weighs more than 11 MB. A heavy picture alone is only listed. Run it before a release.

It does not check what is in a picture. Whether the water is below the valve is for you to see.
