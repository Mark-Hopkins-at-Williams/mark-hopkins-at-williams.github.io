"""Generates the wave crests in the 381 title box and writes them into
src/styles.css.

Each crest is a "smooth sawtooth" running down the box: a long slant out and a
shorter swing back, with no corners. Every tooth along a crest has its own
size and lean, so no crest is a regular repeat.

The crests are drawn into one SVG tile, which CSS tiles behind the title box
and slides toward the shore (see .csci381-welcome-box::before and
@keyframes csci381-ripples; the tile size there must match TILE_W x TILE_H).

Inside the tile, to look more like surf than a regular pattern:
  - each crest morphs through several random shapes, with every tooth
    changing separately, at uneven moments within its cycle;
  - each crest surges a few px toward and away from the shore;
  - each strong crest's bright lip flickers, like foam breaking.
Every crest has its own cycle lengths, so they never fall into step. A second,
still copy of the tile is used when the visitor asks for reduced motion.

The shapes are random but seeded, so rerunning gives the same waves; change
SEED for a different draw.

Run from csci-381-builder:  python3 scripts/waves.py
"""

import random
import re
from pathlib import Path
from urllib.parse import quote

SEED = 381
TILE_W, TILE_H = 400, 480
TOOTH = 120  # height of one tooth; the tile holds TILE_H // TOOTH of them
TEETH = TILE_H // TOOTH

# stroke layers: (width, opacity, x offset). The last, thin, brighter one is
# the lip on the crest's shore (left) side.
BIG = [(26, 0.05, 0), (14, 0.08, 0), (6, 0.10, 0), (2.5, 0.30, -9)]
SMALL = [(14, 0.05, 0), (6, 0.08, 0), (2, 0.18, -5)]

# (x position, stroke layers, vertical shift). Gaps are uneven (72, 58, 92,
# 78, 100) but leave room for the widest swing plus the surge, so crests
# never touch.
CRESTS = [
    (40, BIG, 0),
    (112, SMALL, 45),
    (170, SMALL, 80),
    (262, BIG, 25),
    (340, SMALL, 100),
]

POSES = 6  # random shapes each crest morphs through per cycle
SWING_OUT = (7, 16)  # how far a tooth's peak reaches toward the open water
SWING_BACK = (5, 13)  # how far its trough swings back toward the shore
PEAK_AT = (66, 98)  # where in the tooth the peak falls; later = more lopsided
SURGE = 4  # px a crest drifts toward or away from the shore


def crest_path(peaks, troughs, peak_at):
    """One crest: tooth k runs from trough k out to peak k and back to trough
    k+1. Every peak and trough is vertical, so the teeth join smoothly. It is
    drawn one tooth above and below the tile, so any vertical shift in
    [0, TOOTH) still covers it, and the tooth pattern repeats every TEETH
    teeth, so the tile wraps seamlessly top to bottom."""
    d = f"M{-round(troughs[-1 % TEETH])} {-TOOTH}"
    for i, y in enumerate(range(-TOOTH, TILE_H + TOOTH, TOOTH)):
        k = (i - 1) % TEETH
        out, p, back = peaks[k], peak_at[k], troughs[(k + 1) % TEETH]
        start = troughs[k]
        rest = TOOTH - p
        # whole pixels: decimals add text without visibly changing anything
        pts = [-start, y + 0.35 * p, out, y + 0.65 * p, out, y + p,
               out, y + p + 0.6 * rest, -back, y + p + 0.5 * rest, -back, y + TOOTH]
        a = [round(v) for v in pts]
        d += "C{} {} {} {} {} {}C{} {} {} {} {} {}".format(*a)
    return d


def random_shape(rng):
    return crest_path(
        [rng.uniform(*SWING_OUT) for _ in range(TEETH)],
        [rng.uniform(*SWING_BACK) for _ in range(TEETH)],
        [round(rng.uniform(*PEAK_AT)) for _ in range(TEETH)],
    )


def uneven_times(rng, n):
    """n+1 keyTimes from 0 to 1, at irregular spacings."""
    gaps = [rng.uniform(0.5, 1.5) for _ in range(n)]
    total, t, times = sum(gaps), 0, [0.0]
    for g in gaps[:-1]:
        t += g / total
        times.append(round(t, 2))
    return times + [1.0]


def animate(attr, values, times, secs, extra=""):
    splines = ";".join(["0.45 0 0.55 1"] * (len(values) - 1))  # ease in and out
    return (
        f"<{extra or 'animate'} attributeName='{attr}' dur='{secs}s' repeatCount='indefinite'"
        f" calcMode='spline' keySplines='{splines}'"
        f" keyTimes='{';'.join(f'{t:g}' for t in times)}' values='{';'.join(values)}'"
        + (" type='translate' additive='sum'" if extra == "animateTransform" else "")
        + "/>"
    )


def tile(animated):
    rng = random.Random(SEED)
    body, defs, defs_ids = "", "", []
    for x, layers, dy in CRESTS:
        shapes = [random_shape(rng) for _ in range(POSES)]
        shapes.append(shapes[0])  # loop back to the start
        morph_times = uneven_times(rng, POSES)
        morph_secs = round(rng.uniform(5, 9), 1)
        surge = [f"{rng.uniform(-SURGE, SURGE):.1f} 0" for _ in range(5)]
        surge.append(surge[0])
        surge_times = uneven_times(rng, 5)
        surge_secs = round(rng.uniform(6, 11), 1)
        flicker_secs = round(rng.uniform(2.5, 4.5), 1)
        flicker_times = uneven_times(rng, 5)
        flicker_scale = [round(rng.uniform(0.5, 1.5), 2) for _ in range(5)]
        flicker_scale.append(flicker_scale[0])

        # The crest's shape (and its morph) is defined once in <defs>; each
        # stroke layer is a <use> of it, so the long list of shapes isn't
        # repeated per layer. The path sets no stroke, so each <use> styles it.
        morph = animate("d", shapes, morph_times, morph_secs) if animated else ""
        defs += f"<path id='c{len(defs_ids)}' d='{shapes[0]}'>{morph}</path>"
        ref = f"c{len(defs_ids)}"
        defs_ids.append(ref)
        crest = ""
        for n, (width, opacity, dx) in enumerate(layers):
            is_lip = n == len(layers) - 1 and layers is BIG
            flicker = (
                animate(
                    "stroke-opacity",
                    [f"{opacity * s:.2f}" for s in flicker_scale],
                    flicker_times,
                    flicker_secs,
                )
                if animated and is_lip
                else ""
            )
            shift = f" x='{dx}'" if dx else ""
            crest += (
                f"<use href='#{ref}'{shift} stroke-opacity='{opacity}'"
                f" stroke-width='{width}'>{flicker}</use>"
            )
        surge_anim = (
            animate("transform", surge, surge_times, surge_secs, "animateTransform")
            if animated
            else ""
        )
        body += f"<g transform='translate({x} {dy})'>{surge_anim}{crest}</g>"
    # shared stroke styling for every layer, set once on the root
    svg = (
        f"<svg xmlns='http://www.w3.org/2000/svg' width='{TILE_W}' height='{TILE_H}'"
        f" fill='none' stroke='white' stroke-linecap='round'>"
        f"<defs>{defs}</defs>{body}</svg>"
    )
    return 'url("data:image/svg+xml,' + quote(svg, safe="/:=' ") + '")'


def main():
    css_path = Path(__file__).resolve().parent.parent / "src" / "styles.css"
    css = css_path.read_text()
    for marker, animated in (("waves:animated", True), ("waves:still", False)):
        pattern = rf"(/\* {marker} \*/ background-image: )url\(\"data:.*?\"\);"
        css, n = re.subn(pattern, lambda m: m.group(1) + tile(animated) + ";", css, flags=re.S)
        if n != 1:
            raise SystemExit(f"expected one '/* {marker} */' line in styles.css, found {n}")
    css_path.write_text(css)
    print("updated", css_path)


if __name__ == "__main__":
    main()
