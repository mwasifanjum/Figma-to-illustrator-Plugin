# Figma → Illustrator Pipeline: How Full Fidelity Is Achieved

This is the master reference for *why the exported deck now reproduces Figma exactly* — correct
artboard placement, exact variable-font weights, multi-color/multi-size text runs, and persistent
CENTER/RIGHT alignment. It ties together several previously-separate `docs/*.md` investigations plus
the artboard-positioning fix made on 2026-08-05, which was the last missing piece.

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

---

## File Map

| Concern | File | Key functions |
|---|---|---|
| Figma metadata extraction & baking | `code.js` | `injectTextMetadata`, TID naming |
| SVG export, variable-font placeholder, JSX generation | `ui.html` (export/JS side) | Arial substitution, `BAKED_FIGMA_META` injection, BOM prepend |
| Artboard creation & activation | `ui.html` (JSX side) | `main()` artboard loop, `activateArtboardForObject` |
| Text merge & area-text rebuild | `ui.html` (JSX side) | `mergeTextFrames`, `processGroup`, `rebuildAsAreaText` |
| Font resolution (variable + static) | `ui.html` (JSX side) | Step 4c pass, `getExactFont` |
| Multi-color/size preservation | `ui.html` (JSX side) | `cloneColor`, `moveTextPreservingColor`, Pass 4 segment loop |
| Alignment & Point/Area conversion | `ui.html` (JSX side) | `applyParagraphJustification`, `applyPointTextConversion`, `applyVerticalAlignment` |
| Run diagnostics | `ui.html` (JSX side) | `logMsg`/`_logLines` → `illustrator_run_log.txt` |
