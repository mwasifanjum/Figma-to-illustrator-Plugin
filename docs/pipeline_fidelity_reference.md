# Figma → Illustrator Pipeline: How Full Fidelity Is Achieved

This is the master reference for *why the exported deck now reproduces Figma exactly* — correct
artboard placement, exact variable-font weights, multi-color/multi-size text runs, persistent
CENTER/RIGHT alignment, multi-segment text integrity, and (as of v2.10.0) image DPI fidelity. It ties
together the `docs/*.md` investigations, most recently updated 2026-11-14 (Part 9 performance update,
new Part 11 incl. 11.9 pixel-align, do-not-do items 16–27). If you hit a "text looks
almost right but subtly off" or "positioning is consistently wrong in a weird way" bug, check the
Consolidated Do-Not-Do List at the bottom before debugging from scratch — it's very likely a variant
of something already diagnosed here.

Architecture recap: `code.js` (Figma, extracts + bakes metadata) → `ui.html` (exports SVG, generates
`create-artboards-and-merge-text.jsx`) → the `.jsx` (runs inside Illustrator, rebuilds artboards and
text). See [HANDOFF.md](../HANDOFF.md) for the high-level project history.

---

## Part 1 — Text Landing On The Correct Artboard (the 2026-08-05 fix)

### Symptom
On decks laid out as a **grid** (multiple columns *and* rows of Figma frames — e.g. 5 columns × 3
rows), most artboards rendered with only their title/footer visible. All the multi-line body text
("Area Text") from many different frames piled onto one or two artboards, overlapping into a garbled
mess. Backgrounds, images, and single-line titles ("Point Text") always landed correctly — only
multi-line paragraph bodies were affected.

### Why only Area Text was affected
`processGroup()` branches on `meta.pt` (Figma's point-vs-area-text flag):
- `meta.pt === 1` (Point Text, e.g. titles) → repositioned via `applyParagraphJustification()`
  directly on the frame Illustrator already imported — no artboard lookup needed.
- everything else (Area Text, i.e. paragraph bodies) → rebuilt from scratch via `rebuildAsAreaText()`,
  which needs to know **which artboard is active** so that Figma's frame-local `meta.x`/`meta.y`
  coordinates can be applied 1:1 (see `HANDOFF.md` Root Cause 3B — Illustrator interprets `.left`/`.top`
  relative to whichever artboard is currently active under `ARTBOARDCOORDINATESYSTEM`).

So the artboard-selection helper, `activateArtboardForObject(item)`, is only exercised on the Area
Text path — which is exactly the content that broke.

### Root cause A — matching only the X axis
The first version of `activateArtboardForObject` matched an item to an artboard using only its
X position:
```js
if (globalLeft >= rect[0] && globalLeft <= rect[2]) { ... }
```
On a single-column deck this is unique per artboard. On a **grid**, every artboard in one column
shares the same X range, so the loop always resolved to the *first* X match — i.e. row 1 — silently
collapsing every row onto one artboard.

**Fix:** match both X and Y against the item's bounds center, and if a point still overlaps more
than one artboard, prefer the smallest-area match.

### Root cause B — the real bug: `artboardRect` is coordinate-system-relative
Even after fixing the X/Y matching, every single match still failed (`matches=0` for *every* call,
confirmed via diagnostic logging — see Part 5). The reason: `mergeTextFrames()` sets
```js
app.coordinateSystem = CoordinateSystem.ARTBOARDCOORDINATESYSTEM;
```
globally for the whole merge pass. Under that mode, `Artboard.artboardRect` — like `.left`/`.top` —
is reported **relative to whichever artboard is currently active**, not as an absolute document-space
rect. The code was reading the item's center point under a temporarily-switched
`DOCUMENTCOORDINATESYSTEM` (absolute), but reading `artboardRect` under the ambient
`ARTBOARDCOORDINATESYSTEM` (relative) — comparing two different coordinate spaces, which can only
ever coincidentally match near the currently-active artboard's own origin.

**Fix:** read *both* the item's bounds and every artboard's `artboardRect` inside the same
`DOCUMENTCOORDINATESYSTEM` block, so they're directly comparable:

```js
function activateArtboardForObject(item) {
    if (!item) return;
    try {
        var prevSystem = app.coordinateSystem;
        // Read BOTH the item bounds AND artboardRect under the SAME coordinate system.
        app.coordinateSystem = CoordinateSystem.DOCUMENTCOORDINATESYSTEM;

        var gb = item.geometricBounds; // [left, top, right, bottom]
        var globalLeft = (gb[0] + gb[2]) / 2;
        var globalTop  = (gb[1] + gb[3]) / 2;

        var bestIdx = -1, bestArea = Infinity;
        for (var a = 0; a < app.activeDocument.artboards.length; a++) {
            var rect = app.activeDocument.artboards[a].artboardRect;
            if (globalLeft >= rect[0] && globalLeft <= rect[2] &&
                globalTop  <= rect[1] && globalTop  >= rect[3]) {
                var area = (rect[2] - rect[0]) * (rect[1] - rect[3]);
                if (area < bestArea) { bestArea = area; bestIdx = a; } // smallest match wins on overlap
            }
        }
        if (bestIdx !== -1) app.activeDocument.artboards.setActiveArtboardIndex(bestIdx);

        app.coordinateSystem = prevSystem;
    } catch(e) {}
}
```

Once the correct artboard is active (in the same coordinate system convention used everywhere else),
`rebuildAsAreaText()`'s subsequent `pathItems.rectangle()` + `.left`/`.top` calls land the box exactly
where Figma intended, on the exact right artboard.

### ⚠️ The general lesson (read this before touching any artboard/positioning code)
**`app.coordinateSystem` doesn't just affect `.left`/`.top`/`.position` on page items — it also
changes what `Artboard.artboardRect` returns.** Under `ARTBOARDCOORDINATESYSTEM`, *every* artboard's
rect is expressed relative to whichever one is currently active, not in absolute document space.
Any code that compares an item's position against `artboardRect` (or against another item's position)
must read **both sides of the comparison under the same coordinate system** — normally
`DOCUMENTCOORDINATESYSTEM` for anything that needs to be an absolute, artboard-independent
comparison. This is easy to get wrong because the bug produces *plausible-looking, non-crashing*
output (silent mis-assignment, not an exception) — it will not show up unless you specifically log
match counts.

---

## Part 2 — Variable Fonts Resolve to the Exact Weight

Full detail: [variable_font_weight_mapping_learnings.md](variable_font_weight_mapping_learnings.md).

**Problem:** Illustrator's native SVG importer locks a variable font's weight axis (`wght`) to 900
(Black) the instant it sees a variable-font family name in `font-family`, and `TextFont.axisVector`
is read-only in ExtendScript — there is no way to unlock it after the fact.

**Solution — never let Illustrator see the variable font during SVG import:**
1. **Export time (`ui.html`):** any text using a variable font gets its SVG `font-family` rewritten to
   the placeholder `Arial`, with `font-weight` stripped. Illustrator imports it as a plain static font
   — no axis lock is ever created.
2. **JSX Step 4c (`ui.html`, "Variable Font Replacement Pass"):** after everything else has run, the
   script finds every text frame still rendered in Arial, matches it back to its `BAKED_FIGMA_META`
   entry (by name via `findMeta`, falling back to nearest-position matching, then to the first
   available variable-font metadata entry), resolves the exact PostScript instance name (e.g.
   `PramukhRoundedVariable-Bold`) via `getExactFont()`'s fuzzy scoring, and assigns it **per character**
   (`characterAttributes.textFont = targetVarFont`). Because the frame was never touched by the broken
   SVG import path, Illustrator accepts the named instance natively and renders the correct weight.

`getExactFont(ff, fs)` (`ui.html:2331`) scores every installed font against the requested family +
style string, preferring exact family+style matches, then family-only matches with all style "core
words" present, so weight names embedded oddly (e.g. `SemiBold` vs `Semi Bold`) still resolve.

---

## Part 3 — Multi-Color / Multi-Size Text Runs Preserved Exactly

Full detail: [text_color_character_styles_learnings.md](text_color_character_styles_learnings.md),
[text_alignment_multicolor_log.md](text_alignment_multicolor_log.md).

Figma text with mixed styling (different colors/sizes/fonts within one text node) is baked into
`meta.segments` — an array of `{ start, end, ff, fs, s, lh, ls }` character ranges. The rebuild logic
(`ui.html`, Pass 4 in `applyNamedStylesToAll`) branches on `meta.segments.length > 1`:

- **Per-segment application:** for each segment, resolve its font via `getExactFont()`, then walk its
  character range and set `textFont`, `size`, `leading`, `tracking` directly on each
  `characterAttributes` object.
- **Always iterate backwards** (`for (chi = maxChar - 1; chi >= seg.start; chi--)`). Changing a
  character's size or font in Illustrator can trigger text reflow, which invalidates the *subsequent*
  character DOM references in a forward loop — going backwards means already-visited indices are
  never affected by a reflow at a later (higher) index.
- **Colors are handled completely separately from segments**, because `CharacterStyle.applyTo()`
  always resets fill color, and moving a text range between frames (`.move()`) invalidates any
  `fillColor` object reference you were holding. The fix (`cloneColor()`, `moveTextPreservingColor()`):
  1. Before any merge/move/applyTo, snapshot every character's fill color into freshly-constructed
     `RGBColor`/`CMYKColor` objects (never hold a live reference).
  2. Do all font/size/style work, including `charStyle.applyTo(textRange, true)` — the `true` skips
     baking the style's own color.
  3. Restore the cloned colors onto the final character range as the *very last* step.

This ordering — style/typography first, color restoration last — is why multi-color multi-size runs
survive the merge → area-text-conversion → character-style-application pipeline intact.

---

## Part 4 — CENTER / RIGHT Alignment Persists Exactly

Full detail: [text_alignment_recovery_log.md](text_alignment_recovery_log.md).

Two separate problems had to be solved:

1. **Metadata delivery had to survive Illustrator's own destructive SVG import** (it strips custom
   tags/attributes, and mangles node-ID-based names). The final architecture bakes all metadata as a
   plain JS array (`BAKED_FIGMA_META`) directly into the `.jsx` script text, keyed by a `TID_<id>__name`
   naming convention that survives Illustrator's renaming/space-substitution quirks
   (`unescapeAIName()` normalizes `:`, `;`, and spaces all to `_` before lookup).

2. **Point Text visually jumps when justification is applied.** Illustrator repositions a Point Text
   frame's anchor the instant `paragraphAttributes.justification` changes (CENTER/RIGHT text shifts
   sideways). `applyParagraphJustification()` (`ui.html:1592`) works around this by capturing
   `visualLeft`/`visualTop` immediately before applying justification, then unconditionally restoring
   `.left`/`.top` to those exact captured values afterward — every time the function runs (it can run
   in multiple passes), so the position never accumulates drift.

3. **Area Text needs a correctly-sized, correctly-positioned box before alignment means anything** —
   this is what Part 1's artboard fix, plus `rebuildAsAreaText()`'s use of `meta.x`/`meta.y`/`meta.w`/
   `meta.h` (Figma's own box, not the SVG fragment's arbitrary left edge — see `HANDOFF.md` Root Cause
   3A), actually delivers. Alignment settings were frequently *correct* in earlier iterations but
   invisible/misleading because the box itself was in the wrong place.

4. A final **"Second Pass"** at the end of `mergeTextFrames()` walks every remaining text frame in the
   document and re-applies `justification` from metadata one more time, as a safety net against any
   earlier step that moved a frame between groups/layers (which can silently reset paragraph
   properties in Illustrator).

---

## Part 5 — Debugging Playbook (how this fix was actually found)

The old approach (`figma_to_ai_debug.txt` / `figma_to_ai_log.txt`, dumped to the Desktop with an
`alert()` popup on *every* run) was removed — it was noisy and not actually being used. It was
replaced with a single silent log file:

- **`illustrator_run_log.txt`** is written next to the `.jsx` script itself (i.e. inside the same
  export folder as the SVG/`fonts.txt`), overwritten every run, no popup.
- `main()` prints a **one-time artboard rect dump** right after artboards are created (name + absolute
  `artboardRect`), so you always have ground truth to compare item positions against.
- `activateArtboardForObject()` logs, on every call, the item's center point, how many artboards
  matched, and which one won (or `NONE`).
- `rebuildAsAreaText()` logs the active artboard, the intended box position, the rect immediately after
  `pathItems.rectangle()`, and the frame's final bounds after the `.left`/`.top` correction.

**Method that found the bug:** rather than guessing at Illustrator scripting semantics, add a log line
at every coordinate read/write in the suspect function, re-run, and diff the logged numbers against
hand-computed expectations from the artboard rect dump. The `matches=0 picked=-1` pattern — appearing
for *every single call*, including ones a manual check confirmed should have matched — was the signal
that pointed straight at a systematic (coordinate-system) bug rather than a geometry/data bug.

**For future issues in this area:** if positioning looks "almost right" or "consistently wrong in a
weird way" rather than randomly wrong, suspect a coordinate-system mismatch before suspecting the
math. Add logging, don't guess.

---

## Part 6 — Multi-Segment Text Corruption (differently-sized runs in one merged box)

Full detail: [multi_segment_text_corruption_fix.md](multi_segment_text_corruption_fix.md).

**Symptom:** text boxes containing 3+ differently-sized font runs merged into a single Illustrator
frame could apply the wrong font/size to the wrong characters — a size boundary would land a few
characters early or late, splitting a word across two styles.

**Root cause:** `meta.segments[].start/end` are Figma-native character indices, but the merge pass
inserts synthetic `"\r"` characters to reconstruct line breaks, shifting where those indices actually
land in the final merged character array. Two arithmetic heuristics for tracking that shift
(first-gap-only, then a same/different-size-boundary rule) were each disproven by real exports with
3+ differently-sized runs in one box — there was no single arithmetic rule that held for every case.

**Fix — stop counting, start searching:** `resolveSegmentStarts(meta, mergedText)` searches the
*actual* merged Illustrator text for each segment's own literal opening characters (`meta.chars`,
sent by `code.js` in the same index space as `meta.segments`), instead of trying to predict where
insertions shifted it to:

```js
function resolveSegmentStarts(meta, mergedText) {
    var starts = [];
    var searchFrom = 0;
    for (var i = 0; i < meta.segments.length; i++) {
        var seg = meta.segments[i];
        var snippet = meta.chars.substring(seg.start, seg.end).replace(/^\s+/, "").substring(0, 16);
        var foundIdx = (mergedText && snippet.length >= 2) ? mergedText.indexOf(snippet, searchFrom) : -1;
        if (foundIdx > -1) {
            starts.push(foundIdx);
            searchFrom = foundIdx + 1;
        } else {
            // Fallback: the old arithmetic estimate, clamped so it can't jump backward.
            starts.push(Math.max(adjustSegIndexForShift(meta.k, seg.start), searchFrom));
            searchFrom = starts[i] + 1;
        }
    }
    return starts;
}
```

Correct regardless of segment count or size differences, because it never has to know how many
`"\r"`s were inserted or where — one segment's end is simply the next segment's found start,
since segments are contiguous and non-overlapping by construction. The old arithmetic path is kept
only as a fallback for the rare case a segment's snippet is too short/blank to search for.

---

## Part 7 — Area-Text Top Gap (Figma's "Vertical trim" reproduced exactly)

**Symptom:** TOP-anchored area text had a gap above the first line that didn't match Figma, and no
fixed padding value scaled correctly across every font/size combination — an approximation always
undershot some boxes and overshot others.

**Root cause:** Figma's Text panel has a "Vertical trim" setting (Basics panel) — "Standard"
(default) reserves the font's normal leading space above the first line, same as a browser line box;
"Cap height to baseline" removes that reserved space so glyphs sit flush against the box edge. A
fixed-offset approximation can't reproduce this because real font ascent/cap-height metrics aren't
derivable from just `fontSize`/`lineHeight`.

**Fix:** stop approximating and use Illustrator's own equivalent option,
`areaTypeOptions.firstBaseline`, which is computed from the actual font's real metrics:

```js
if (vAlign === "TOP") {
    textFrame.textPath.areaTypeOptions.firstBaseline =
        (vt === 1) ? FirstBaselineType.CAPHEIGHT : FirstBaselineType.LEADING;
}
```

`vt` is `tn.leadingTrim === "CAP_HEIGHT" ? 1 : 0`, captured in `code.js` (`injectTextMetadata`) and
baked into `meta.vt`. Scoped to TOP only — CENTER/BOTTOM vertical positioning was already
independently tuned via `rebuildAsAreaText`'s extra-height distribution, and this specific symptom
was never reported for those.

---

## Part 8 — Vertical-Align Companion Script Workflow

Full detail: [vertical_align_workflow.md](vertical_align_workflow.md).

Illustrator's Area Type vertical-alignment setting (`areaTypeOptions.verticalJustification`) can be
*set* via scripting, but doesn't reliably *visually apply* without further user interaction on at
least one real Illustrator install — an Action Manager automation attempt to force a recalculation
was abandoned (see the linked doc for why). The plugin instead **tags** affected frame names with a
marker and ships two small standalone companion scripts —
`02-select-center-align.jsx` / `03-select-bottom-align.jsx` — that find every tagged frame, unlock/
unhide it and its ancestor chain, select it, zoom the view (`fitall`) so the selection is actually
visible, and report the real post-selection count (not the attempted count — a frame on a
locked/hidden layer could previously be counted but never actually selected). The user then applies
**Type > Area Type Options > Align** themselves, in a normal (non-modal-alert-blocked) moment.

---

## Part 9 — Performance: ~6x JSX Pipeline Speedup

The bottlenecks were all **host-application round-trips repeated far more often than necessary**,
not algorithmic complexity:

- **`Artboard.artboardRect` is a host round-trip, not a plain JS property.** It was being re-read
  live for every artboard on every text block's artboard-matching call. Fixed by reading every
  artboard's rect once into a plain JS array (`CACHED_ARTBOARD_RECTS`), under
  `DOCUMENTCOORDINATESYSTEM` so it's absolute (see Part 1), right after artboards are created.
- **Redundant artboard activation:** most consecutive `activateArtboardForObject()` calls belong to
  the same frame. `LAST_ACTIVATED_ARTBOARD_IDX` skips `setActiveArtboardIndex` when the target
  artboard is already active instead of reissuing a same-index no-op.
- **"Has a TID ancestor" was computed by walking back up the parent chain** for every one of
  ~1600+ mostly-irrelevant SVG-import wrapper groups on a large deck — the single largest cost in
  the script. `collectGroups()` already visits every ancestor before its descendants, so the same
  boolean is now computed forward, for free, while descending — no upward walk needed at all.
- **`findMeta()` is a pure function of `(tfName, groupName)`** — memoized, since large decks call it
  on the same names repeatedly.
- **`.textRange.characters` and `.length`** were being re-resolved (each a host round-trip) on every
  iteration of per-character loops; cached once per loop instead.

None of these changed behavior — only how many times the ExtendScript↔Illustrator bridge was
crossed to get it.

### Update 2026-11-14 — the next ~13× came from the progress bar, not the text code
A real 15-page deck (224 text layers, 5,831 groups) still took **~340 s**. Per-stage timing (new, see
below) put **97–99 %** of that in the merge loop, and a finer breakdown inside it put **311.8 s** in
"per text layer: loop + progress window" — while the actual point-text, area-text and merge work summed
to about **17 s**.

**Root cause:** `updateProgress()` called `_progWin.update()` **and `app.redraw()`**. `app.redraw()`
repaints the whole document window (15 artboards, large linked images). The merge loop called it on
every 5th text layer *and* on the last layer of every group — thousands of full repaints.

**Fix:** `updateProgressInRange()` (merge loop only) is wall-clock throttled to one refresh per 750 ms
and calls `updateProgress(..., lite = true)`, which refreshes only the small palette and skips
`app.redraw()`. Stage-level calls are unchanged. **Result on the same deck: 339.9 s → 25.3 s.**

**The lesson:** every earlier optimisation in this part chased host round-trips *per item*, and the
biggest cost was a single UI call. Measure first.

**Built-in diagnostics (always on, near-zero cost):** the JSX's final "Done!" alert now ends with
- a **Timing** list (`stageMark` / `stageSummary`): setup, collectGroups, processGroup loop, second pass,
  swatch cleanup, colour/swatch passes 1–3, typography pass 4, symbols, variable-font pass, CMYK, final
  tagging, TOTAL — each with seconds and % of total;
- a **Merge-loop breakdown** (`phMark` / `phaseSummary`, summed over all groups) plus counts: groups
  scanned/skipped, text layers (point vs area), fragments merged.
Ask for a screenshot of that alert before optimising anything again.

**Still open (cost ~13 s of the remaining 25 s):** the loop counts **7,204 text layers for 224 real
ones** (7,149 "point"). `processGroup` collects *all descendant* text frames for every ancestor group that
has no TID ancestor, so each text frame is re-visited once per wrapping group. Cutting that to one visit
per frame would roughly halve the remaining time but changes iteration semantics — verify against a
side-by-side before shipping.
A tried-and-removed idea: a "Fast script run" checkbox that skipped the colour/swatch passes. Measured
saving ≈ 4 s (1 %) — the swatch passes were never the problem.

---

## Part 10 — Image DPI Preflight

Full detail: [image_dpi_preflight.md](image_dpi_preflight.md).

Unrelated to the text pipeline above, but the same category of problem: **silent, undetectable
quality loss with no signal anywhere it happened.** `exportAsync` renders every raster at
`imageDpi/72 × frameScaleFactor` — always exactly the requested DPI, regardless of whether the
source bitmap actually had that many pixels. A 400px source placed at print size becomes a "300 DPI"
PNG with Figma having silently upsampled it. The **Scan Image DPI** feature reads each placement's
true source resolution (`figma.getImageByHash().getSizeAsync()`, previously unused anywhere in this
codebase) and reports the *actual* effective DPI per fill scale mode (FILL/FIT/CROP/TILE), before
export — plus the exact source pixels needed to fix it, and the largest size the current source can
safely print at. Deliberately does not attempt upscaling (see the linked doc for why).

---

## Part 11 — Nested Frames, Swatch Inheritance, Masks and Effects (the 2026-11-14 fixes)

Found on a real 15-page deck whose frames sit inside `Section › Frame` (deeply nested layers), by
comparing every Figma frame with the Illustrator result through the Illustrator MCP. Root causes, in the
order they were found. Live-tested import facts that back them: [illustrator_svg_import_findings.md](illustrator_svg_import_findings.md).

1. **Text metadata origin (nested frames).** `processNode` (`code.js`) measures text on a **clone** that is
   moved to a backstage page (so it sits at local x/y), but subtracted the **original** frame's absolute
   origin. For a top-level frame the two coincide; for a frame inside Sections/other frames the baked
   `meta.x/y` were off by thousands of points (e.g. `x:-456, y:2561` instead of ~42) and every area-text box
   landed off-artboard, page numbers jumped to the left margin. **Fix:** pass the clone's own
   `absoluteBoundingBox` to `injectTextMetadata`. Rasters use the original node + original origin and were
   never affected.
2. **Swatch poisoning (JSX `applyNamedStylesToAll`).** A nameless shape inherited a `__SWATCH_` tag from up
   to 15 ancestors, and the **first** item recorded under a style id defined that swatch's colour for the
   whole document — so "Color Tertiary Paper" became the Forest navy and every page background tagged Paper
   turned navy (navy text/buttons then vanished). **Fix:** a nameless item inherits only from its **nearest
   named ancestor**, and a tag binds an item only if the item's own colour already equals the swatch's
   (otherwise it keeps its value). Verified: `GetSwatches`/`GetVisualAppearance` showed the swatch value.
3. **Clipping paths force-filled (JSX Pass 1/3).** Clip paths are nameless; they inherited the page swatch
   tag, `recordColorMapping` records a STYLE assignment even for a fill-less item, and Pass 3 forces
   `filled = true` — and a filled clipping path **draws its fill** (light/white boxes behind clipped text).
   **Fix:** skip `PathItem.clipping` items in both passes.
4. **Mask nodes' strokes (Outline Strokes).** `detachAndOutline` outlined the stroke of a *mask* node; the
   outlined copy inherited `isMask` and clipped the photo above it to a 1 px ring (page 14 portrait vanished).
   **Fix:** skip `isMask` nodes (Illustrator and Affinity-legacy paths).
5. **Rotated / flipped rasters placed from unrotated attrs.** `spliceLinkedImage` took x/y/width/height from
   the SVG element (the unrotated local geometry) although the exported PNG already contains the rotation.
   **Fix:** when `absoluteTransform` is rotated/flipped, use the visual bounding box.
6. **Mask-group children dropped.** The `<g mask>` → `<clipPath>` conversion replaced the whole group with
   only the clipped image, deleting any other child (text sitting in the same Figma mask group). **Fix:**
   keep the remaining children after the clipped image.
7. **Text fill-opacity.** Ignored by Illustrator on `<text>`. **Fix:** mirror to `opacity` in the SVG and bake
   `meta.fo` for the JSX.
8. **Blend modes / background blur.** `shouldRasterize` no longer bakes a *pure-vector* node just because it
   has a blend mode (Illustrator imports `mix-blend-mode` natively; baking in isolation lost the blend —
   page 4's Color-Dodge lines went grey, page 8's Multiply icons washed out). **Background-blur** nodes are
   still baked, but **with the pixels behind them**: `exportNodeWithBackdrop` clones the page frame into a
   clipped wrapper the size of the node, fades everything painted above the node to opacity 0 (not
   `visible=false`, which could reflow auto-layout) and exports the wrapper; it falls back to the isolated
   export on any failure. *Not yet verified in a live Figma run.*
9. **Area-text vertical offset — "Pixel-align text boxes" (always on since 2026-11-16; was a default-ON option) (`PIXEL_ALIGN_AREA_TEXT`, JSX Step 4d).**
   Measured on the test deck by matching row profiles of each text layer in Illustrator against Figma: the 169
   *point-text* layers are within ±1 px (their position comes straight from the SVG), but the 55 rebuilt
   multi-line *area-text* layers sat 0–5 px low, growing with font size (~4.4 px at 56 pt) — `rebuildAsAreaText`
   places the box at Figma's node top and Illustrator's own first-baseline (font ascent) differs from Figma's
   (the in-code comment records that `areaTypeOptions.firstBaseline` is unavailable on this install, so it cannot
   be set directly). Fix (default ON since v3.5; skipped for boxes mixing different sizes/families, but Regular+Bold of one family/size is aligned): (a) before the rebuild read the SVG fragment's exact first-line baseline
   (`readBaselineDoc`, point-text `.anchor`, document coordinates); (b) after fonts/leading are final
   (`alignAreaTextBaselines`), duplicate each finished area frame, set it to `"H"`, `createOutline()` it and read
   `geometricBounds[3]` — an "H" sits on the baseline, so that is the real first baseline; (c) move the box by the
   difference. Guards: shifts > 12 pt ignored, frames whose segments differ in font/size skipped (a differing
   line-height alone is fine), the probe is always removed and any point-text sibling with identical contents is
   swept, and the "Done!" alert reports moved/aligned/skipped/failed, cleanup problems and the failing stage with
   the first error messages. **Verified (4th live run):** moved 55, failed 0, all 55 area layers within ±1 px
   (mean −0.02 px, 46 at exactly 0), run 25.3 s. **One deck only** — keep it default-OFF until a second,
   different deck (other fonts/sizes, mixed-size boxes, CENTER/BOTTOM alignment) has been through it.
   Two earlier attempts failed and are worth remembering: `convertAreaObjectToPointObject()` does **not** return
   point text on this install (kind stayed `AREATEXT`), and the first version left 55 stray probe duplicates.

---

## Consolidated Do-Not-Do List

1. Don't compare an item's position against `artboardRect` (or vice versa) without first confirming
   both are read under the *same* `app.coordinateSystem` — `ARTBOARDCOORDINATESYSTEM` makes
   `artboardRect` relative to the active artboard, not absolute.
2. Don't match items to artboards using only one axis (X or Y) — grid layouts need both.
3. Don't rely on `pointFrame.geometricBounds` of a single merged SVG fragment for center/right anchor
   math — Figma's SVG exporter pre-offsets fragment left edges arbitrarily.
4. Don't move an `AreaText` into a transformed `GroupItem` before setting `.left`/`.top` — Illustrator
   double-applies the transform. Set position after the move.
5. Don't call `doc.artboards.add()` without re-tracking the active artboard index afterward — it
   auto-activates the newest artboard.
6. Don't write `.jsx` files without a UTF-8 BOM (`﻿`) — ExtendScript misreads multi-byte/smart-quote
   characters via the OS ANSI codepage otherwise, corrupting line-wrap math.
7. Don't let a variable font's real family name reach Illustrator's SVG importer — it permanently locks
   the weight axis at 900 for that text run with no scripting way to undo it.
8. Don't apply a `CharacterStyle` to a text range without `applyTo(range, true)` — the `true` skips
   resetting the fill color, which would otherwise wipe out preserved per-character colors.
9. Don't iterate forward when setting per-character `size`/`font` on a segment — later reflow
   invalidates subsequent character DOM references. Always iterate backwards.
10. Don't touch `mergeTextFrames`/`processGroup` without a local `try/catch` per group/metadata-group —
    a single unguarded exception used to silently kill merging for the rest of the document. Guards are
    now in place at both the `for (var i = allGroups.length - 1; ...)` group level and the
    `for (var key in framesByMeta)` metadata-group level inside `processGroup`.
11. Don't try to predict how many synthetic `"\r"` line-break characters shift a segment's original
    Figma character index — no arithmetic rule held across every real-world case. Search the actual
    merged text for the segment's own opening characters instead (`resolveSegmentStarts`).
12. Don't approximate Figma's "Vertical trim" with a fixed padding offset — use Illustrator's own
    `areaTypeOptions.firstBaseline`, which reads the real font's metrics.
13. Don't re-attempt Action Manager automation to force Illustrator's Area Type vertical-alignment
    setting to visually apply — it doesn't reliably work on every install. Use the tag +
    companion-script pattern instead (Part 8).
14. Don't re-read `Artboard.artboardRect` (or any other host-app property) inside a hot loop if it
    doesn't change between calls — cache it once. This was the single largest cost in the whole
    script (Part 9).
15. Don't assume `exportAsync`'s output DPI reflects the source image's real resolution — it doesn't.
    Read the source's true size via `getImageByHash().getSizeAsync()` before trusting any DPI number
    (Part 10).
16. Don't measure text on a clone and subtract the *original* node's absolute origin — use the clone's own
    (Part 11.1). Only decks with nested frames expose it.
17. Don't let a nameless item inherit a `__SWATCH_` tag from anything but its nearest named ancestor, and
    don't let a tag bind an item whose own colour differs from the swatch's (Part 11.2).
18. Don't force `filled = true` on, or bind a swatch to, a clipping path (`PathItem.clipping`) — a filled
    clip path draws its fill (Part 11.3).
19. Don't outline the stroke of a mask node (`isMask`) — the copy becomes a second mask (Part 11.4).
20. Don't rasterize a pure-vector node only because of its blend mode; Illustrator imports `mix-blend-mode`.
    Don't bake a background-blur node in isolation — it has nothing to blur (Part 11.8).
21. Don't call `app.redraw()` (or any whole-document UI refresh) from a per-item loop. It cost ~311 s of a
    ~340 s run (Part 9, 2026-11-14 update). Throttle by wall-clock time and refresh only the palette.
22. Don't guess where JSX time goes — read the Timing / Merge-loop breakdown in the "Done!" alert first.
23. Don't send real font family names to Illustrator's SVG importer to "save" the JSX font pass: static
    families work, variable families don't (and risk the axis lock). A "Real font names in SVG" option was
    built and removed — see [illustrator_svg_import_findings.md](illustrator_svg_import_findings.md) §1.
24. Don't say the JSX is optional. The raw import is one artboard with one text object per line; the JSX
    creates the artboards/layers, merges lines, builds area text, swatches, styles, symbols and CMYK.
25. Don't use `convertAreaObjectToPointObject()` to measure an area frame's baseline — it does not return point
    text on the user's install. Use the duplicate → `"H"` → `createOutline()` → `geometricBounds[3]` probe (Part 11.9).
26. Don't ship a feature that creates temporary objects without checking they are gone: after any such test, search
    for duplicated text through the Illustrator MCP (`FindObjects` with `searchText`, or pairs of text objects with the
    same top-left). The first pixel-align attempt silently left 55 duplicates.
27. Don't trust an export made while the Figma plugin window has been open since before a `ui.html` edit — Figma keeps
    the loaded UI. Close and reopen the plugin, then confirm the new code is in the exported `.jsx` (grep for it).

---

## File Map

| Concern | File | Key functions |
|---|---|---|
| Figma metadata extraction & baking | `code.js` | `injectTextMetadata`, TID naming |
| SVG export, variable-font placeholder, JSX generation | `ui.html` (export/JS side) | Arial substitution, `BAKED_FIGMA_META` injection, BOM prepend |
| Artboard creation & activation | `ui.html` (JSX side) | `main()` artboard loop, `activateArtboardForObject`, `CACHED_ARTBOARD_RECTS` |
| Text merge & area-text rebuild | `ui.html` (JSX side) | `mergeTextFrames`, `processGroup`, `rebuildAsAreaText` |
| Font resolution (variable + static) | `ui.html` (JSX side) | Step 4c pass, `getExactFont` |
| Multi-color/size preservation | `ui.html` (JSX side) | `cloneColor`, `moveTextPreservingColor`, Pass 4 segment loop |
| Multi-segment index resolution | `ui.html` (JSX side) | `resolveSegmentStarts`, `adjustSegIndexForShift` (fallback) |
| Alignment & Point/Area conversion | `ui.html` (JSX side) | `applyParagraphJustification`, `applyPointTextConversion`, `applyVerticalAlignment` |
| Vertical-align companion scripts | `ui.html` (export/JS side) | `buildSelectByMarkerScript` |
| Image DPI preflight | `code.js` | `collectImagePlacements`, `srcPxPerFigmaPx`, `runDpiScan` |
| Run diagnostics | `ui.html` (JSX side) | `logMsg`/`_logLines` → `illustrator_run_log.txt` |
| Timing diagnostics in the "Done!" alert | `ui.html` (JSX side) | `stageMark`/`stageSummary`, `phMark`/`phaseSummary` |
| Progress bar (throttled, no redraw) | `ui.html` (JSX side) | `updateProgress(..., lite)`, `updateProgressInRange` |
| Raster/bake decision, backdrop bake | `code.js` | `shouldRasterize`, `hasComplexEffect`, `hasBackgroundBlur`, `exportNodeWithBackdrop` |
| Mask → clipPath conversion, rotated raster placement | `code.js` | `processNode` mask loop, `spliceLinkedImage(..., preferFallbackGeom)` |
| Text metadata origin / fill opacity (`meta.fo`) | `code.js` | `injectTextMetadata`, `metaFrameAbs` in `processNode` |
| Swatch tag inheritance, clip-path guard | `ui.html` (JSX side) | `buildTagSearchName`, `recordColorMapping`, Pass 1/3 in `applyNamedStylesToAll` |
| Area-text baseline alignment (always on) | `ui.html` (JSX side; the UI always bakes `PIXEL_ALIGN_AREA_TEXT = true`) | `readBaselineDoc`, `alignAreaTextBaselines`, `segmentsDifferInSizeOrFont`, `PIXEL_ALIGN_AREA_TEXT` |

---

## Part 12 — Line pitch, wrap fit and the 37-frame verification (2026-11-15/16)

Test file: Figma "Pixel-align test cases" (37 frames: body, headline, centre/right/justified, valign, mixed sizes/weights, rotated 90°/−8°, lists,
overflow, clipped, auto-layout). Method: render each Illustrator artboard (`exportFile`, PNG24, artboard-clipped, 72 dpi) and each Figma frame
(`get_screenshot`, `maxDimension` = frame width) at 1:1, reduce both to row/column ink profiles and find the integer shift that minimises the
difference. Result on export 24: 0 px on 21 frames, ±1 px on 16, 0 px horizontally on all; Affinity (spreads exported to PNG through
`Document.export`) is within ±1 px on all 37 as well.

1. **Per-line baselines (`meta.nly`) and line ends (`meta.nle`).** `code.js` bakes Figma's own line ends; the panel (`bakeLineEnds`) bakes them from the
   FINAL SVG, whose ids carry the frame prefix. `fixLinePitch` sets each line's leading to Figma's exact baseline-to-baseline pitch (e.g. a 44 pt
   Inter title: Figma 53, script 55). `fixAreaWrap` nudges the box width ±0.5…4 % until each line ends where Figma's did; order is overflow fit →
   wrap fit → overflow fit, lists excluded, overset text skipped.
2. **Paragraph spacing was counted twice (case 19).** Figma's baseline pitch already contains the paragraph spacing, and the script also applies it as
   `spaceAfter`, so a heading + subhead + body box came out 7 px and 16 px too low. Lines that start a paragraph now get `pitch − spaceAfter`.
3. **Lists, rotation, mixed first lines, overflow** — see the CHANGELOG entries dated 2026-11-15.
4. **Affinity CMYK:** `code.js` must pass a built-in press-profile id (`FOGRA51`); `""` makes the engine throw `Unsupported ICC profile ""`. The
   profile is downloaded once from `registry.color.org` (allowed in `manifest.json`, CORS `*`) and cached.
5. **Panel messages:** `.message.warning` (lemon yellow, `--notice`) for non-error notices; red only for errors. It is deliberately a different hue from
   the orange Illustrator accent and the green Affinity accent.

---

## Part 14 - Live shadows (Affinity)

Measured by importing IDML into Affinity 3.3.3 and comparing with Figma renders.

| Fact | Consequence |
|---|---|
| Imported shadow matches when size = 1.2 x Figma blur radius | `fpPrepareShadows` (ui.html) scales the radius before the writer |
| Only the last drop shadow on an object survives | one copy of the shape per drop shadow, placed behind |
| Negative spread is ignored | copy shrunk by the spread, spread 0 |
| Positive spread cannot be matched at any size or choke | image (`fpNeedsRaster` in code.js) |
| IDML cannot carry a layer blur | image |
| Writer puts no effect on paths, and drops fill opacity once a shape has an effect | image |

`fpNeedsRaster` reaches the vendored walker through a bundle-time hook in `engine/build-engine.js`.
Outline-only shapes with a shadow are images. Known gaps: a shadow clipped by a nested frame is not clipped (FX 46); a rasterised
shadow loses its own blend mode (FX 49).

**Switch off (`liveEffects: false`):** `fpCanSplitShadow` keeps the walker from imaging the layer; `fpShadowsToImages` (code.js, after the walk)
renders a temporary shape carrying only the shadows and adds it as an image element. Drop shadows go behind the layer, inner shadows over its
background (below its children). Layers that cannot hide a picture behind them follow the normal rules. Layer and pictures are written as one group (except the page frame).

---

## Part 13 - Editable effects (Illustrator)

Toggle `liveEffects` (panel) -> `liveFxSpec()` in `code.js` decides per layer; a qualifying layer is wrapped in a group `FXE_n` on the export clone,
its effects are stripped, and `BAKED_LIVE_FX` carries them to `applyLiveEffects()` (JSX, runs BEFORE the CMYK conversion).

**Calibration (measured, do not guess):** Figma blur sigma = `0.4237 x radius` (drop shadow and layer blur). Illustrator Drop Shadow `blur` = sigma in pt
(x1.017). Illustrator Gaussian Blur `blur` is counted in raster pixels, so value = `0.4166 x radius x ppi / 72`. The script sets Document Raster Effects
to 144 ppi with 300 pt padding (smaller padding clips large blurs to a rectangle). Changing the ppi afterwards changes the Gaussian blur sizes.

**Recipes**
- One drop shadow, no spread: native *Drop Shadow* on the group (RGB colour passed in the effect XML).
- Spread, or 2+ drop shadows: one recoloured copy per shadow behind the layer (opacity, blend, offset, live *Offset Path* + *Gaussian Blur*).
- Inner shadow: a clipping group "Inner Shadow" = (large rectangle with the shape cut out, offset/spread/blur) clipped by the shape.
- Layer blur: live *Gaussian Blur* on the group.
- Inner shadow on a filled frame / component / instance: Figma paints it on the background, under the children. On the export clone
  (`moveInnerShadowToBackground`, code.js) auto layout is turned off, a "background" rectangle takes the fill and corner radii and is wrapped in its own
  `FXE_` group with the inner shadows; drop shadow / blur go on the frame's group. Needs exactly one opaque fill and no stroke. Spread is dropped on
  frames that do not clip content (Figma draws none there). Renders pixel-identical in Figma before and after the transform.

**Still rasterized:** noise, texture, glass, shader, background blur, progressive blur; image-filled layers; inner shadow on groups, unfilled or
see-through frames, text or stroked layers; spread/multiple shadows over bitmaps; see-through layers whose shadow Figma hides behind the shape.

**Harder cases (FX 29-52):** instances, auto layout, hidden effects, lines, stars, stacked inner shadows, drop + blur, text glows, screen glow
matched on first export. Blend mode / opacity must sit on the wrapper group, and a parent clip must be re-injected (`FXC_n`). Also rasterized:
hollow shape or see-through group under a hidden-behind shadow, inner shadow on multi-subpath shapes (Illustrator scripting cannot clip with a
compound path). Alpha masks with a non-white fill are whitened (`whitenAlphaMasks`) because Illustrator reads every mask as luminance.

**Gotchas:** Illustrator's SVG import turns `_` in ids into spaces (`f0 FXE 0`). Illustrator's `applyEffect` XML names are
`Adobe Drop Shadow`, `Adobe PSL Gaussian Blur`, `Adobe Offset Path`.

**Test file:** Figma "Live effect test cases" section (28 frames, one variable each). Differences vs Figma are <= 8/255 per pixel except
anti-aliased curve/glyph edges (verified on a real plugin export, including text after the text-merge pass; the second line of the shadowed text sits 1 px off).
FX 27 (noise) is a resampled image, so its grain differs pixel by pixel. A 1.5x CMYK export matches the 1x one (only 1 px resampling edges), so offsets, spread and blur scale correctly.

**CMYK:** `executeMenuCommand('doc-color-cmyk')` is the LAST step (STEP 7) -- afterwards the running script cannot reach any document, not even a
stored object reference. Never add document work after it. Colour differences remain by nature of CMYK:
saturated colours shift, and ANY 50% black renders darker in the converted SVG document (103 vs 127) -- flat shapes exactly like shadows, so it
is deliberately not compensated.

**Performance rule (2026-12-05):** never index `document.pageItems` (or any large flat collection) in a loop -- Illustrator looks items up by
position, so it is O(n^2) (last 2,000 of 28,000 items took 26x longer than the first 2,000). To walk groups use `layer.groupItems` /
`group.groupItems` (direct children). A 245 s run became 15 s with identical output.
