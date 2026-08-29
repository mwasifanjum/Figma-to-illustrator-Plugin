# Image DPI Preflight — Architecture & Methodology

Added in v2.10.0 (2026-08-09). See also
[pipeline_fidelity_reference.md](pipeline_fidelity_reference.md) Part 10.

---

## The Problem: A Silent, Undetectable Blind Spot

The export pipeline renders every raster node through `exportAsync` at
`imageDpi/72 × frameScaleFactor` (`code.js`, the raster loop in `processNode`):

```js
var baseScale = (config.imageDpi || 300) / 72;
var targetScale = baseScale * (config.frameScaleFactor || 1);
var pngBytes = await exportTgt.exportAsync({format:"PNG", constraint:{type:"SCALE", value:targetScale}});
```

This means the PNG written into the ZIP is **always exactly the DPI selected in the `Image DPI`
dropdown** — regardless of whether the source bitmap in Figma actually had that many pixels. Figma's
renderer silently upsamples a low-resolution source to fill the requested scale. Verified against a
real export (`Test_Export/13/1_RGB/`): a `926pt`-wide placement produced a `3859px`-wide PNG —
`3859 / 926 = 4.167 ≈ 300/72`, exactly the requested 300 DPI, with no indication anywhere of what the
*source* image's real resolution had been. Nothing in the pre-v2.10.0 codebase ever read a source
bitmap's true pixel dimensions — `figma.getImageByHash`, `.getSizeAsync()`, and `fill.imageHash` did
not appear anywhere in `code.js` or `ui.html`.

**Consequence:** a deck can pass through the entire pipeline, land in Illustrator, and go to print
soft — with no signal at any stage that it happened. The scanner exists to surface that signal
*before* export, not after a print run comes back blurry.

---

## Why This Wasn't Just "Add an Upscaler"

Deliberately scoped as **report-only**. Two reasons, decided explicitly rather than assumed:

1. **A naive resample (bicubic/Lanczos) adds nothing.** `exportAsync`'s `SCALE` constraint already
   performs exactly that kind of resample when it upsamples a low-res source to the target DPI. Doing
   it again client-side would reproduce the identical soft result already baked into the PNG — pure
   theater, no quality gain.
2. **Real super-resolution (the only approach that would actually help) has a real cost.** It needs
   a third-party API (there is no good keyless free option for genuine AI upscaling), a new
   `manifest.json` `networkAccess` domain grant, the user's own API key stored in
   `figma.clientStorage`, uploading client artwork to a third party, and writing the result back into
   the user's Figma document (`figma.createImage`) — i.e. mutating the source file, not just the
   export.

Given that, the scanner is built to make the *existing* workaround (go find/re-export a higher-res
source in Figma) as fast as possible instead: every failing row reports the exact source pixel
dimensions needed and the largest size the current source can safely print at, so there's no
back-and-forth math required to act on the result. The data model (one row per placement, keyed by
node id) is deliberately shaped so a per-row "Upscale" action could bolt on later without a redesign,
if the tradeoffs above ever become acceptable for a given use case.

---

## The DPI Math

One unified quantity drives every number in the report — **source pixels consumed per Figma px**,
derived differently per fill `scaleMode` (`code.js`, `srcPxPerFigmaPx`):

```js
function srcPxPerFigmaPx(fill, srcW, srcH, nodeW, nodeH) {
  var mode = fill.scaleMode || "FILL";
  if (mode === "FIT") return Math.max(srcW / nodeW, srcH / nodeH);   // contain: long axis governs
  if (mode === "TILE") return (fill.scalingFactor > 0) ? (1 / fill.scalingFactor) : null;
  if (mode === "CROP") {
    var m = fill.imageTransform;
    if (m && m[0] && Math.abs(m[0][0]) > 0) return (srcW * Math.abs(m[0][0])) / nodeW;
  }
  return Math.min(srcW / nodeW, srcH / nodeH);                        // FILL / cover: short axis governs
}

effectiveDpi = srcPxPerFigmaPx * 72 / frameScaleFactor
```

**Sanity anchors** (verified in code against the real functions, not a reimplementation):
- An image placed at native pixel size in `actual` (1×) mode: `srcPxPerFigmaPx = 1`,
  `frameScaleFactor = 1` → exactly **72 DPI**. Correct — Figma px are defined as 72/inch at 1×.
- The same image in a frame forced to a fixed width, e.g. a 1920px-wide frame scaled to 11in
  (`frameScaleFactor = 792/1920 = 0.4125`): `72 / 0.4125 ≈ 174.5 DPI`. Correct — shrinking the frame
  concentrates the same source pixels into a smaller physical area, raising effective resolution.
- FILL vs FIT on a 4000×2000 source in a 1000×1000 box: FILL (cover, short axis governs) → 144 DPI;
  FIT (contain, long axis governs) → 288 DPI. FIT always yields a higher number for the same
  source/box because it never crops, so less of the source is "spent" per unit area shown.

A row is marked **"Approximate"** rather than treated as exact when the fill's geometry can't be
reduced to a single-axis ratio safely: `TILE` fills, or a `CROP` whose `imageTransform` carries
shear/rotation (`m[0][1]` or `m[1][0]` non-zero).

`frameScaleFactor` and the target-width computation are the **exact same functions the export path
uses** (`computeTargetWidthPoints`/`computeFrameScale`, extracted from the inline export code
specifically so the two could never drift apart) — the scanner's numbers describe what Export would
actually produce, not an approximation of it.

---

## Verdict Bands

Chosen deliberately narrow, per explicit direction that print work needs a genuine 300, not "close
enough":

| Band | Rule (target = selected DPI) | Meaning |
|---|---|---|
| **Pass** | `effDpi >= target` | Prints at or above the requested resolution. |
| **Warn** | `effDpi >= target * 0.85` | 85–99% of target — usable for most print, worth a look. |
| **Fail** | below that | Will visibly soften at the placed size. |

At a 300 DPI target: pass ≥300, warn 255–299, fail <255.

---

## Traversal: Why It's a Separate Walk, Not a Reuse

The scanner does **not** reuse the export's `prepareNamesSync` walker, for two concrete reasons:

1. `prepareNamesSync` **stops descending at the first rasterizable ancestor** — so an image nested
   inside a group with a blend mode or effect is never seen individually; the whole group becomes one
   opaque PNG from the export's point of view. A DPI scan needs to keep descending to find every
   actual image fill regardless of what rasterizes around it.
2. `shouldRasterize()` (which drives the export walker) is `true` for **any visible effect or
   non-normal blend mode**, with no image involved at all — drop shadows, `MULTIPLY` groups, etc.
   Those produce `img_*.png` files with no source bitmap to grade; giving them a DPI verdict would be
   noise, not signal.

`collectImagePlacements(node, frameNode, config, out, depth)` is a purpose-built, read-only traversal
(`code.js`): never clones, never mutates `.name`, never creates a temp page, honors
`config.stripHidden` the same way the export does, and pushes one entry per fill where
`f.type === "IMAGE" && f.visible !== false && f.imageHash` — a node can legitimately carry multiple
image fills. It always recurses into children, capped at 400 total placements and depth 60 to bound
worst-case runtime on pathological documents, reporting a truncation note rather than hanging.

Source dimensions come from `figma.getImageByHash(hash).getSizeAsync()` — the **first use of this
API anywhere in the codebase**. Each lookup is wrapped in try/catch and cached per unique hash (not
per placement), so a deck reusing one photo 40 times pays for one size lookup and one thumbnail
export, not forty.

---

## Export Integration

Chosen scope: **warn before export**, not a hard block and not a written-into-ZIP report file (both
considered and explicitly declined in favor of the lighter-weight option). The UI caches the last
scan's verdict counts keyed by a signature of `{selection ids, target DPI, scale mode, width value/
unit, strip-hidden}`. On the Export button's first click, if a *matching* cached scan found failures,
export doesn't fire — instead the button becomes "Export Anyway" for ~8 seconds and a warning toast
names the failure count; a second click within that window proceeds. Changing any setting that feeds
the DPI math invalidates the cache immediately. If no scan has been run, Export behaves exactly as it
did before this feature existed — nothing is forced.

---

## Verification Performed

- DPI math validated against the **real functions extracted from `code.js`** (not a parallel
  reimplementation): native-pixel anchor cases, all four width-unit conversions, all four fill
  `scaleMode`s, verdict-band boundaries, and a self-consistency identity between the "max safe size"
  and "effective DPI" figures reported side-by-side in the same row.
- `computeTargetWidthPoints`/`computeFrameScale` extraction (shared between scan and export) checked
  bit-identical to the original inline export logic across 8,400 generated input combinations.
- UI/plugin message contract cross-checked both directions (every `postMessage` type sent has a
  matching handler, and vice versa) and every referenced DOM id confirmed present in markup.
- **Confirmed working in real Figma use** (2026-08-09, user-reported): the scanner runs against real
  documents and reports sensible results, so `getImageByHash().getSizeAsync()`, the standard
  FILL-fill path, and the scan → modal → Export-guard wiring are field-verified, not just proven in
  isolation.
- **Still unconfirmed on real documents:** FIT/CROP/TILE fills specifically (only FILL has been
  exercised so far), rotated-CROP "Approximate" flagging, the 400-placement cap on a genuinely large
  deck, and "Zoom to" on a node nested several groups deep. Exercise these before relying on the
  scanner's numbers for a deck that uses them.
