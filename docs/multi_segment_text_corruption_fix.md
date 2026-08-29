# Multi-Segment Text Corruption — Root Cause & Final Fix

This document covers a bug affecting any merged text box with **3 or more differently-sized/styled
runs** (`meta.segments.length > 2`) — the wrong font/size/leading landed on the wrong characters,
usually starting a few characters early or late and splitting a word or line across two styles. It
was found and fixed on 2026-08-08 (commit `e64cdb5`). See also
[pipeline_fidelity_reference.md](pipeline_fidelity_reference.md) Part 6 for the short version, and
[text_alignment_multicolor_log.md](text_alignment_multicolor_log.md) for the related but distinct
multi-color merge architecture this sits on top of.

---

## The Setup

Figma text with mixed styling inside one text node is captured by `getStyledTextSegments()` in
`code.js` as `meta.segments` — an array of `{ start, end, ff, fs, s, lh, ls }` **Figma-native
character indices**. `meta.chars` (the full literal text of the node, in the same index space) rides
along with it.

The Illustrator-side merge (`processGroup`/`mergeTextFrames` in `ui.html`) walks the SVG-imported
`PointText` fragments for that node and concatenates their contents into one merged character array,
inserting a synthetic `"\r"` between fragments wherever the vertical gap between them looks like a
paragraph/line break. Pass 4 (`applyNamedStylesToAll`) then needs to apply each segment's
font/size/leading to the *right slice* of that final merged array — using `seg.start`/`seg.end`
directly as raw indices.

**The problem:** `seg.start`/`seg.end` are Figma-native indices. The merged array is longer than
Figma's original text, because of the inserted `"\r"`s — and only *some* of those insertions actually
correspond to a break that existed in Figma's original text; others are pure synthetic additions.
Every real character after the first insertion point is shifted right by however many `"\r"`s were
inserted before it. Apply `seg.start` unshifted, and everything after the first gap is wrong — which
is exactly the symptom that was reported ("fixing the first line fixes everything after it" — a
single cumulative offset, not independent per-line errors).

---

## Attempts & Failures Log

| Attempt | Approach | Result |
|---|---|---|
| **Attempt 1 — "first gap only"** | Assume only the very first inserted `"\r"` in a block is a real net `+1` shift; everything after it is unaffected. | ❌ **FAILED.** Real exports with a header + multiple body paragraphs have gaps at *every* paragraph boundary, not just the first one. Only the segments before the second gap came out correct. |
| **Attempt 2 — "same/different-size boundary" heuristic** | Guess whether a given `"\r"` insertion is a net `+1` (pure synthetic addition) or net `0` (replacing a Figma newline the SVG import silently dropped) based on whether the font size changed across that gap. | ❌ **FAILED.** Disproven by a real 3-segment block where the *second* real boundary needed a *third*, different rule that no size/position heuristic predicted. There was no consistent signal in the data this heuristic had access to. |

Both heuristics failed for the same underlying reason: they were trying to *predict*, from indirect
signals (gap size, size boundary), something that has no reliable indirect signal — whether a
specific `"\r"` insertion nets to `0` or `+1` shift depends on SVG-import fragment behavior that
varies per document.

---

## The Fix — Stop Guessing, Start Searching

The insight (credited to the user noticing "ran it twice and it was almost right" — a strong signal
of a *constant offset* bug, not a random one): **don't try to predict the shift at all.**
`meta.chars` is the segment's own literal text, in the same index space as `seg.start`/`seg.end`.
Instead of counting insertions, search the *actual* merged text for each segment's own opening
characters and use wherever it's actually found:

```js
// ui.html — supersedes the arithmetic shift-tracking (_segmentIndexShifts / adjustSegIndexForShift)
function resolveSegmentStarts(meta, mergedText) {
    var starts = [];
    var searchFrom = 0;
    for (var i = 0; i < meta.segments.length; i++) {
        var seg = meta.segments[i];
        var snippet = "";
        if (meta.chars && typeof seg.start === "number" && typeof seg.end === "number") {
            try {
                snippet = meta.chars.substring(seg.start, seg.end);
                // Strip leading whitespace/newlines: Figma's own literal break characters at a run
                // boundary aren't reliably preserved as-is through the SVG import, but the first
                // real visible character of the run is.
                snippet = snippet.replace(/^\s+/, "").substring(0, 16);
            } catch (eSnippet) {}
        }
        var foundIdx = -1;
        if (mergedText && snippet && snippet.length >= 2) {
            foundIdx = mergedText.indexOf(snippet, searchFrom);
        }
        if (foundIdx > -1) {
            starts.push(foundIdx);
            searchFrom = foundIdx + 1; // next segment must start at or after this one
        } else {
            // Fallback: the old arithmetic estimate, clamped so a bad fallback can't jump
            // backward before an already-resolved segment.
            var fallback = adjustSegIndexForShift(meta.k, seg.start);
            starts.push(Math.max(fallback, searchFrom));
            searchFrom = starts[i] + 1;
        }
    }
    return starts;
}
```

Called from Pass 4's segment loop with the frame's own final content (`item.contents`) as
`mergedText`. One segment's **end** is simply the **next segment's found start** — segments are
contiguous and non-overlapping by construction, so there's no separate end-search needed:

```js
var mergedTextForSegs = item.contents;
var segStarts = resolveSegmentStarts(meta, mergedTextForSegs);
for (var sgi = 0; sgi < meta.segments.length; sgi++) {
    var adjSegStart = segStarts[sgi];
    var adjSegEnd = (sgi + 1 < segStarts.length) ? segStarts[sgi + 1] : (msChars ? msChars.length : seg.end);
    // ... apply font/size/leading/tracking to characters[adjSegStart .. adjSegEnd)
}
```

This is correct regardless of segment count, size differences, or how many `"\r"`s got inserted at
which boundaries — it never has to know. The old arithmetic path (`adjustSegIndexForShift`,
`_segmentIndexShifts`) is kept only as a fallback for the rare case where a segment's snippet is too
short/blank to search for, or genuinely isn't found.

---

## A Second, Related Bug Fixed in the Same Pass

A header/body leading value was being derived from raw frame-to-frame `topDiff` (the vertical gap
between two merged SVG fragments), which is contaminated by differing font-metric box tops between
differently-sized fragments — a header in 38pt and a body in 14pt don't have comparable "box top"
positions even when their baselines are correctly spaced. Fixed by using the incoming line's own
natural `lh` (line-height) from its own metadata instead of measuring the gap between fragments.

---

## Guardrails Added Alongside This Fix

- `code.js`: text nodes now have their fonts explicitly loaded (`figma.loadFontAsync`) before
  `getStyledTextSegments()` reads styled ranges — segment extraction had previously run on
  potentially-unloaded fonts, which is a latent correctness risk even when it happens to work.
- **This codebase has near-zero error isolation by default.** While investigating this bug, a
  separate pre-existing issue was found: an unguarded null `tMeta` access inside `processGroup` could
  throw and silently kill merging for the *rest of the document* — not just the one group with bad
  metadata. `try/catch` guards were added at both the group level
  (`for (var i = allGroups.length - 1; ...)`) and the metadata-group level
  (`for (var key in framesByMeta)`) inside `processGroup`. **If you touch `processGroup` or
  `rebuildAsAreaText` again, add a local `try/catch` around your new code too** — don't rely on an
  outer guard existing where you're working; this bug pattern (one exception voids the rest of a
  large document) has bitten this codebase more than once (see also
  [pipeline_fidelity_reference.md](pipeline_fidelity_reference.md) Do-Not-Do item #10).

---

## Verification Method (repeatable for future regressions)

Do not guess at where a segment boundary landed — log it and compare against ground truth:

1. Build a real Figma text box with 3+ differently-sized runs, including at least one paragraph
   break between differently-sized runs and one run that's a single word.
2. Export and run the JSX. `resolveSegmentStarts` logs each segment's `start -> adjStart`,
   `end -> adjEnd`, and whether the value actually changed from the raw Figma index — via `logMsg`,
   which writes to `illustrator_run_log.txt` next to the exported document (see
   [pipeline_fidelity_reference.md](pipeline_fidelity_reference.md) Part 5 for the general debugging
   playbook this project uses).
3. Confirm each segment's resolved character range, read back from `item.contents`, matches the
   segment's own `meta.chars` snippet exactly — not just "looks about right" in the Illustrator UI.
4. **Do not trust "ran it once and it looked fine."** The bug that started this investigation was
   found because the user re-ran the same export and the *second* run looked "almost right" —
   a single cumulative-offset bug can partially self-correct or appear intermittently depending on
   which gaps a given document happens to hit. Test with a genuinely 3+ segment, multi-paragraph
   block, not a 2-segment single-line one.
