# Outlined Text Swatch Binding (Illustrator) — Root Cause & Final Fix

This document covers the "outlined text is not swatch-applied" bug — working with **Outline Text** on
(the `svgOutlineText` option, which flattens live text into vector glyphs before SVG export), the
resulting glyph paths did not pick up their named Figma swatches in Illustrator, falling back to
anonymous hex/CMYK value swatches instead. It was diagnosed live (via the Illustrator MCP)
and fixed on 2026-08-29.

There are **four independent root causes** stacked on top of each other. Each one on its own is
necessary but not sufficient; they had to be fixed together for outlined text to bind.

---

## Symptom

With **Outline Text** checked at export:
- Text glyphs import as `CompoundPathItem` (vector letter outlines with counters).
- They render **the correct color** but are **not bound to a named swatch** — the fills are plain raw
  RGB values, so editing a swatch later does nothing to them, and the Swatches panel shows the
  Figma style colors as anonymous entries instead of `Color 4` / `Ruby` / `White`.
- Non-outlined text (normal `TextFrame` / shapes) binds correctly. Only outlined glyphs fail.

A secondary, user-facing regression introduced *while* working on this: a **white box behind the
AEES star logo** (a clip mask got a white fill).

---

## Root cause 1 — the `__SWATCH_` tag never landed on the text glyph in the SVG

**File:** `code.js`, `applyAllTags()`

`applyAllTags` was called with the **original** `node`, but the SVG is exported from the **clone**
(`exportNode`). `prepareNamesSync()` renames every TEXT clone to `TID_<id>__<base>`, so in the SVG a
text element appears as:

```svg
<path id="f0_TID_982_4655__Website__SWATCH_White" .../>
```

Shapes keep their bare names (`f0_Rectangle 2`), so they tag fine. But `applyAllTags` looks up the
styled node by `sn.name` (the *original* name, e.g. `"Website"`), building the needle
`id="Website"` — which **never matches** the actual `id="f0_TID_982_4655__Website"`. So text (and
therefore outlined text) never got its `__SWATCH_`/`__STYLE_`/`__STROKE_` tag.

**Fix:** map a styled node to the SVG id it actually exports with, using the same formula
`prepareNamesSync` uses for TEXT:

```js
function svgIdForNode(sn) {
  if (sn.type === "TEXT") return "TID_" + sn.id.replace(/:/g, "_") + "__" + sn.name.replace(/[^a-zA-Z0-9_$]/g, "_");
  return sn.name;
}
```

Tagging for TEXT now uses this TID id; shapes are unchanged and rasterized nodes are left alone.

---

## Root cause 2 — Illustrator mangles `__SWATCH_` into spaces in some item names

**File:** `ui.html`, `extractName()`

Illustrator's SVG importer is inconsistent with underscores. A non-symbol export imports as
`f0 TID 982 4655  Website  SWATCH White` (spaces), while symbol/nested glyphs keep the underscores
(`f0_TID_I982_4664;18_263__Slide_number__SWATCH_Color_4__STYLE_Note`). The JSX's `extractName`
searched for the literal `"__SWATCH_"` separator, so the space-mangled form read as **no tag** and
fell back to a raw VALUE.

**Fix:** strict 1:1 space→underscore normalization before parsing. Illustrator converts each `_`
to exactly one space, so `replace(/ /g, "_")` round-trips the name back to the exact original id,
preserving the `__` boundaries. Runs must NOT be collapsed (that would destroy the `__`
separator). Real word-spaces (e.g. "What drives us" → `What_drives_us`) round-trip correctly too,
and the captured name is re-expanded at the end.

```js
var norm = fullName.replace(/ /g, "_");
if (norm.indexOf(prefix) === -1) return null;
var parts = norm.split(prefix);
if (parts.length > 1) { var stylePart = parts[1].split("__")[0]; return stylePart.replace(/_/g, " "); }
```

---

## Root cause 3 — `CompoundPathItem.fillColor` is `null` on fresh import (the big one)

The single biggest blocker. Outlined glyphs are **`CompoundPathItem`**, and on fresh SVG import
their own `fillColor` reads `null`/`undefined` in ExtendScript — *even though they render with a
correct fill*. The fill actually lives on the compound's **sub-paths** (`pathItems`), not the
wrapper.

Consequences, the first of which is the actual reason nothing bound:

1. `recordColorMapping` read `obj.fillColor` → `null` → returned early on "NoColor" → **no
   assignment was ever recorded**, so Pass 3 never touched the glyph. This is why the diagnostic
   repeatedly reported `CompoundPath bound: 0, NOT bound: 0`.
2. `CompoundPathItem.filled` also reads `false`, and forcing `filled = true` does **not** make
   `fillColor` readable.

**Fix (Pass 1, `ui.html`):** read the fill from sub-path 0 and pass it as a fallback, so the glyph
can be recorded with its real colour:

```js
var _cpFallbackFill = null;
if (tn === "CompoundPathItem") {
  try { if (item.pathItems && item.pathItems[0]) { var _spfc = item.pathItems[0].fillColor; if (_spfc && _spfc.typename !== "NoColor") _cpFallbackFill = _spfc; } } catch(eSpFb) {}
}
recordColorMapping(item, "fillColor", itemNameForTag, "__SWATCH_", true, _cpFallbackFill);
```

`recordColorMapping` now accepts `fallbackColor`: if `fillColor` is null/NoColor but a tag OR a
fallback colour resolves, it records the assignment (STYLE for a named tag, VALUE for a bare colour
that the value→named redirect then maps onto a named swatch).

**Fix (Pass 3):** the wrapper's `fillColor = SpotColor` is **property-only** — it reads back as a
SpotColor but does **not** drive the rendered fill. The render comes from the sub-paths, so also set
the swatch on every sub-path:

```js
try { assignment.obj.filled = true; } catch(eFilled) {}
if (assignment.obj.typename === "CompoundPathItem") {
  var _subPaths = assignment.obj.pathItems;
  if (_subPaths) for (var _sp = 0; _sp < _subPaths.length; _sp++) {
    try { _subPaths[_sp].filled = true; } catch(eSpF) {}
    try { _subPaths[_sp][assignment.prop] = swatch; } catch(eSp) {}
  }
}
assignment.obj[assignment.prop] = swatch;
```

**Fix (colourless STYLE entries in Pass 2):** an outlined glyph recorded a `STYLE:` assignment with
no colour (its fillColor read null). Resolve colourless `STYLE:` entries from an already-existing
document swatch of the same name (a matching shape usually created it), so Pass 3 has a swatch to
bind.

---

## Root cause 4 — a nameless glyph inherited a frame-level tag (multi-colour title, white box)

Two separate symptoms shared this root: **`buildTagSearchName`'s ancestor walk climbed too far.**

A nameless item (empty ExtendScript `name`; Illustrator auto-names it `<Compound Path>` /
`<Clipping Path>` but the real `.name` is `""`) walks up the ancestor chain to find a
`__SWATCH_`/`__STYLE_` tag. The walk was widened to 15 levels "because outlined text nests deeper" —
but that let a **multi-colour title glyph** climb past its own text group (`f0 TID 982 4656 Subtitle`,
which correctly has NO swatch) all the way to the frame's background tag
(`f0 13 Page 13 SWATCH White`) and wrongly inherit **White**. That made the multi-colour heading
render white.

The **white logo box** was the same class of bug but at the source: Figma emits the logo's clip
rect with `fill="white"` inside the `<clipPath>`, so the clip path inherited a white fill / got
bound to the White swatch and rendered as a box.

**Fix 1 — stop the ancestor walk at a content/frame boundary (`buildTagSearchName`).** Match the
*stable* substrings (not separators), because Illustrator mangles underscores into spaces
(`TID_` → `TID `, `Footer__SYMBOL__` → `Footer SYMBOL`):

```js
if (/TID|SYMBOL|FRAME|Clip/.test(pname)) break;
```

So a nameless item stops at its own text/symbol/frame/clip group instead of climbing to the frame
tag. Verified traces:
- clip path → breaks at `<Clip Group>` → inherits nothing
- multi-colour title glyph → breaks at `TID` → stays gold/green
- chip background (`f0_Frame 1…`) → does **not** match `FRAME` (case-sensitive) → still finds
  `__SWATCH_Color_5`

**Fix 2 — gate the `filled = true` forcing on actual text glyphs.** Forcing `filled = true` on
every CompoundPathItem (which originally was how the fix made `fillColor` readable) also hit the
logo clip rect, giving it a default white fill. Now it only fires when the name carries a `TID`
marker (a real outlined text glyph):

```js
var _isTextGlyph = /(^|__)TID_|TID /.test(itemNameForTag);
if (tn === "CompoundPathItem" && _isTextGlyph) { try { item.filled = true; } catch(eFill) {} }
```

**Fix 3 — strip `fill` from `<clipPath>` content at the source (`code.js`).** The definitive fix for
the white box: per SVG spec only geometry matters for clipping, but Illustrator honours the fill
Figma puts on clip rects. `stripClipPathFills()` rewrites any shape fill inside a `<clipPath>` block
to `fill="none"`:

```js
function stripClipPathFills(svgStr) {
  return svgStr.replace(/<clipPath\b[^>]*>[\s\S]*?<\/clipPath>/g, function(clipBlock) {
    return clipBlock.replace(/(<(?:path|rect|circle|ellipse|polygon|polyline|line)\b[^>]*?)(\sfill="[^"]*"|\sfill='[^']*')/g, '$1 fill="none"');
  });
}
```

This is deterministic and preferred over the JSX-side clip-mask detection, which proved unreliable
across Illustrator installs (neither `isClippingMask`, the `<Clipping Path>` name, nor
`parent.clipping` fired consistently). All JSX-side clip-mask hacks were removed.

---

## Attempts & Failures Log

| # | Approach | Result |
|---|---|---|
| 1 | Widen `buildTagSearchName` walk 5 → 15 levels | **Wrong direction** — the tag never reached the SVG (root cause 1), so more depth changed nothing. |
| 2 | Pass the clone (`exportNode`) to `applyAllTags` so names match | Reverted — risked corrupting raster image links (`RID_` ids). Replaced with the targeted `svgIdForNode`. |
| 3 | Remove the `item.filled` gate so compound paths get recorded | Necessary but insufficient — `fillColor` still read `null`, so `recordColorMapping` early-returned on NoColor (root cause 3). |
| 4 | Force `item.filled = true` before the read | Also insufficient — `fillColor` stayed `null` even after forcing (root cause 3). |
| 5 | `extractName` run-collapse to a single `_` | **Bug** — destroyed the `__` boundary. Replaced with strict 1:1 (root cause 2). |
| 6 | JSX-side clip-mask detection (`isClippingMask`, `<Clipping Path>`, `parent.clipping`) to skip/un-fill clip paths | **Failed** — none of the three detections fired on the real clip path across installs. Replaced with the source-level `stripClipPathFills` (root cause 4 fix 3). |

---

## The diagnostic approach that made it possible

An Illustrator MCP server was connected (`opencode.json`, `mcp.illustrator`), letting the plugin's
export be introspected **live** — reading back swatch binding (`fillColor` typename vs SpotColor),
object structure, bounds expansion, and the rendered PNG — rather than trusting a render or guessing
at Illustrator's internals. That live introspection is what proved each root cause:

- `CompoundPathItem.fillColor` reads `null` on import (the `fillColor reads` diagnostic).
- The wrapper's `fillColor` reads as a SpotColor but the **rendered** fill comes from the sub-paths
  (only visible when reading the rendered output).
- Illustrator mangles `_` → spaces in some item names (read directly from the live item names).

These were temporary diagnostics in the JSX (surfaced in the "Done!" alert and a folder-level
diagnostics file) and were stripped once the fix was confirmed — they are not in the shipped path.

---

## Verification confirmed by the user

- Single-colour outlined text binds to its named swatch (`Color 4`, `Ruby`, `White`).
- Multi-colour title binds per-run (gold → `Lemon Yellow`/`Color 5`, green → `Color 4`).
- White box behind the star logo is gone.

Known, accepted limitation (not a bug): two styles/variables resolving to the same hex value de-dupe
to whichever is encountered first (e.g. `Color 5` vs `Lemon Yellow` both `#F0C71C`) — the value→named
redirect picks one, not both.
