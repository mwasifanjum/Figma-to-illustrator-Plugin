# Text Alignment & Multi-color Export — Solution Log

## The Core Problem

Figma exports mixed-color text as multiple independent `<text>` tags in SVG. Each fragment has absolute x/y coordinates relative to the full artboard, using `text-anchor="end"` for right-aligned text. Illustrator's SVG importer interprets these as left-anchored Point Text frames at absolute positions, causing words to overlap or misalign.

Additional complication: `applyAllTags` in the Figma plugin walks the parent chain up to 5 levels and tags every ancestor group with `__ALIGN_RIGHT`/`__ALIGN_CENTER`. This creates nested aligned groups in Illustrator's imported SVG, making simple per-group merge logic produce duplicate Area Text boxes.

---

## Current Approach — Character Buffer Area Text Rebuild

**Strategy:** Capture character-level data from source Point Text frames, delete sources, rebuild as a single Area Text frame with all character attributes preserved. Apply alignment last.

### Implementation in `illustrator-scripts/create-artboards-and-merge-text.jsx`

**1. `buildCharBuffer(frames)`**
- Iterates frames in reverse DOM index (Illustrator stacks SVG text in reverse of reading order)
- For each character: captures `{ val, textFont, size, fillColor }`
- Skips Illustrator's trailing paragraph-end marker (`\r` / `\n`)
- Uses `cloneProperColor` to deep-copy color objects

**2. `createAreaTextFromBuffer(doc, buffer, groupBounds, name)`**
- Creates invisible rectangle path at `groupBounds.top`/`left`, width = `groupBounds.width + 20` (small padding to prevent precision-induced wrapping)
- Converts to Area Text via `doc.textFrames.areaText(textPath)`
- Tags frame name with `__MULTICOLOR__` marker
- Sets full string once via `textRange.contents = str`
- Applies per-character attributes (font, size, fillColor) in a single loop

**3. `processGroup` integration**
- **Early exit:** If parent group also has an `__ALIGN_` tag, skip — parent will collect all TextFrames via `collectTextFrames` and merge correctly. Prevents duplicate Area Text boxes from nested aligned groups.
- **allText branch** (direct children all TextFrames): char-buffer rebuild, then `group.remove()`
- **else-if (align) branch** (mixed children, has align tag): `collectTextFrames` to find all descendant TFs. If ≥2 frames: char-buffer rebuild. If 1 frame and parent has no align tag: existing `rebuildAsAreaText` path

**4. Alignment applied LAST**
- `applyParagraphJustification(frame, align)` sets `Justification.RIGHT` or `CENTER`
- `fitAreaTextToAlignment` positions: `left = groupRight - frame.width` for RIGHT, center math for CENTER

**5. Pass 4 color preservation**
- `charStyle.applyTo(item.textRange)` homogenizes per-char colors with the style's fill
- For `__MULTICOLOR__`-tagged frames: snapshot per-char `fillColor` before `applyTo`, restore after
- Preserves mixed colors through the named-style application pass

---

## Why This Approach Works

- **No `textRange.move`**: avoids Illustrator's source-metric retention that broke prior JSX-merge attempts
- **Character-level capture**: preserves font, size, and color per character regardless of source frame structure
- **Area Text with oversized box**: prevents the exact-width wrapping failure
- **Parent-skip logic**: per-group processing remains O(n) — scales to hundreds of artboards without degradation
- **Alignment last**: no mid-process justification that could reshuffle character offsets
- **Color snapshot in Pass 4**: character styles don't overwrite the mixed-color output

---

## Status

Implemented in `illustrator-scripts/create-artboards-and-merge-text.jsx`:
- `buildCharBuffer` (~line 398)
- `createAreaTextFromBuffer` (~line 426)
- `processGroup` parent-skip early exit (top of function)
- Pass 4 `__MULTICOLOR__` snapshot/restore in `applyNamedStylesToAll`

Verification targets:
1. Right-aligned mixed-color text (2+ colors, same line) → single Area Text, correct right edge
2. Center-aligned mixed-color text → single Area Text, centered
3. Single-color right-aligned text → unchanged (existing path preserved)
4. Hundreds of artboards → no performance regression (per-group processing preserved)
