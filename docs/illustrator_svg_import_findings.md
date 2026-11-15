# Illustrator SVG-Import Behaviour — Live-Tested Findings (2026-11-14)

Everything here was measured by opening a small hand-written SVG (or a real export) in a running
Illustrator through the Illustrator MCP and reading the result back (`GetTypographyMetrics`,
`GetVisualAppearance`, `GetObjectStructure`, `CapturePreview`/`Export`). Nothing is inferred from
documentation. Test SVGs lived in a scratch folder; none are committed.

Use this before designing anything that relies on "Illustrator will just import it correctly".
Companion to [pipeline_fidelity_reference.md](pipeline_fidelity_reference.md) and
[variable_font_weight_mapping_learnings.md](variable_font_weight_mapping_learnings.md).

---

## 1. Fonts

### Static fonts (SUSE Regular/Medium, installed as separate files)
`font-family="SUSE" font-weight="500"`, `font-family="SUSE Medium"` and `font-family="SUSE-Medium"` all
import as real **SUSE Medium**. On a real 15-page export (224 text layers, all SUSE Regular/Medium) a
copy of the SVG with the Arial placeholder replaced by real family + weight matched Figma's fonts,
sizes, wrapping and positions closely with **no JSX at all**.

### Variable fonts (Mona Sans, Montserrat, Oswald, Bricolage Grotesque installed as variable files)
The SVG cannot select an axis value:

| Request | Imported as |
|---|---|
| Mona Sans, any `font-weight`, `font-stretch`, `font-variation-settings`, or `MonaSans-ExtraBold` | always the default instance (**ExtraLight**) |
| Montserrat `font-weight` 300 | Regular (wrong) |
| Montserrat `font-weight` 700 / keyword `bold` | SemiBold (wrong) |
| Montserrat `font-weight` 900 | Black (correct) |
| Montserrat-SemiBold (PS-style name) | SemiBold; `Montserrat-Bold` → Regular (inconsistent) |
| Oswald `font-weight` 300 / `Oswald-Light` | Regular (wrong) |
| `font-family="'Montserrat', sans-serif"` + 700 | **Helvetica Now Display Bold** — the generic fallback wins |
| A family name Illustrator doesn't know (e.g. `Bricolage Grotesque 96pt ExtraBold`) | Arial |

After import, `ReplaceFont` (family + style) *does* set instances by name (Montserrat Bold, Mona Sans
ExtraBold, Oswald Light all read back). **Caveat:** that only proves the style *name* reads back. The
project's own investigation ([variable_font_weight_mapping_learnings.md](variable_font_weight_mapping_learnings.md))
found a hidden `wght` axis lock at 900 when a variable family name reaches the importer, with no script
way to undo it. The fonts tested here are different from the font that produced that finding, so the two
results do not contradict each other — but the render/axis was not verified in this round.

**Conclusion kept:** the Arial placeholder + JSX font pass stays. A "Real font names in SVG" opt-in was
built and then **removed** at the user's request: it would send variable families to the importer on
mixed decks (reintroducing the lock) and the plugin cannot reliably detect variable families
(only a name heuristic). Do not re-propose it without a reliable variable-font detector.

---

## 2. Text boxes cannot be expressed in SVG
Tested forms, all on a real Illustrator import:

| Form | Result |
|---|---|
| `inline-size` + `white-space:pre-wrap` | one long unwrapped line (point text) |
| `shape-inside:url(#rect)` | one long unwrapped line |
| `<foreignObject><div>` | empty clipped group, no text |
| `textLength` | honoured (stretches one line) |

And the existing behaviour, confirmed: each `<tspan>` line of a multi-line `<text>` imports as a
**separate text object** (page 14's paragraph = 7 objects). Merging those lines back into one editable
text object, and building real area-type boxes, can only be done by the JSX (`mergeTextFrames` →
`processGroup` → `rebuildAsAreaText`). Single-line text imports as one object and needs no merge.

## 3. The raw import is ONE artboard
Opening the SVG gives a single artboard the size of the whole canvas. Per-frame artboards, layers per
frame, symbols, global swatches, named character styles and the RGB/CMYK conversion are all created by
the JSX. "JSX optional" is only true for how a single page *looks*, never for the document structure.

## 4. Blend modes import natively
`style="mix-blend-mode:multiply"` / `color-dodge` on a group or element is imported as a real
Illustrator blend mode (`multiply`, `color_dodge` read back via `GetVisualAppearance`). Figma's SVG
export emits exactly that style for groups/frames/vectors with a blend mode. Therefore a **pure-vector**
node whose only reason to rasterize is its blend mode must NOT be baked — see `shouldRasterize` in
`code.js`. (A node with an IMAGE fill or a real effect is still baked.)

## 5. Text `fill-opacity` is ignored; `opacity` is honoured
Illustrator drops `fill-opacity` on `<text>` (muted captions / dimmed numbers import at full strength)
but honours `opacity`. `code.js` rewrites text `fill-opacity="x"` to `opacity="x"` in the SVG and bakes
`meta.fo`; the JSX re-applies it as the frame's opacity.

## 6. A filled clipping path DRAWS its fill
A path with `is_clip_path: true` *and* a fill renders that fill. The JSX colour-binding pass must never
touch clipping paths (see §Pass 1/3 in the CHANGELOG entry for 2026-11-14). `GetVisualAppearance` shows
it directly: `is_clip_path: true` + a non-empty `fill_stack`.

## 7. ExtendScript `name` vs the label the MCP shows
`<Group>`, `<Clip Group>`, `<Clipping Path>`, `<Rectangle>` are the MCP's *display* labels for objects
whose scripting `name` is the **empty string**. Code that tests names with a regex such as `/Clip/`
never matches those wrappers.

## 8. ExtendScript behaviour learned on the user's install (from live JSX runs, not the MCP)
The MCP has no tool that runs ExtendScript, so these came from the JSX's own "Done!" alert diagnostics:
- `TextFrame.anchor` on an **SVG-imported point-text fragment** returns the first-line baseline origin
  (`[x, y]`, readable under `DOCUMENTCOORDINATESYSTEM`).
- `areaFrame.duplicate().convertAreaObjectToPointObject()` does **not** produce usable point text here — the probe
  object's `kind` stayed `TextType.AREATEXT` for all 55 frames. (The existing `applyPointTextConversion` already
  has a fallback because of this.) Do not build measurement on it.
- What does work: `dup = areaFrame.duplicate(); dup.contents = "H"; ol = dup.createOutline();` then
  `ol.geometricBounds[3]` (document coordinates, y up) is the first baseline; remove `ol`. The frame's first-character
  formatting (font, size, leading) is kept when `contents` is replaced.
- `app.redraw()` repaints the whole document window; calling it per text layer cost ~311 s of a ~340 s JSX run
  (see pipeline reference Part 9). `_progWin.update()` alone is cheap.
- Figma keeps a plugin's `ui.html` loaded while its window is open: after editing it, close and reopen the plugin
  (an export from the stale window silently uses the old generated script — confirm by grepping the exported `.jsx`).

### 8b. More ExtendScript facts (2026-11-15, from the 37-frame test file; all verified live through COM `DoJavaScript`)
- `TextFrame.lines` counts only VISIBLE lines (overset lines are hidden); `lines[n-1].end < textRange.end` is the overset test, and growing
  `textPath.height` reveals more lines. `textPath.top` stays fixed while the height grows.
- `lines[k].end` is the absolute character offset where line k ends, so Figma's per-line end offsets (from its one-tspan-per-line SVG) can be
  compared directly. Text composition is lazy after font swaps: call `app.redraw()` once before measuring wraps mid-script.
- `paragraph.insertionPoints[0].contents = "..."` is a silent NO-OP; `paragraph.characters[0].contents = marker + "\t" + characters[0].contents` works.
  `TextRange.textRuns` does not exist. `paragraph.tabStops = [ti]` works (`new TabStopInfo(); ti.position = pt`), `TabStopAlignment` is not needed.
  A TAB after a hanging-indent marker does NOT snap to the left indent in Illustrator — set a tab stop at the indent.
- `rotate(angle, ..., Transformation.TOPLEFT)` pivots on the path's top-left corner. Figma rotates a node about ITS origin, so rotate then
  translate by (R - I) * (frame corner - Figma origin) to be equivalent to rotating about the origin.
- At script top level, `var path = ...` collides with a host global (reads come back `undefined`); inside functions it is fine. Prefer other names.
- Figma's SVG: justified text = one tspan PER WORD (same y for a line); multi-style text = a `<g id>` containing one `<text>` per run; sort tspans by
  (y, x) to get reading order. SVG ids have no `f<N>_` frame prefix inside code.js (the panel adds it), so id matching must happen in the panel.
- Testing the exported script safely: copy the SVG to a UNIQUE file name before `Application.Open` (Illustrator re-activates an already-open
  document of the same path, and the script would re-run on it), write a diagnostic copy of the .jsx that logs to a file instead of `alert`,
  and save it WITH a UTF-8 BOM (without it every literal non-ASCII character in the template turns to mojibake).

## 9. How to reproduce a comparison (the method that found most of these bugs)
1. Export from the plugin; open the `.svg` in Illustrator (raw) and/or run the JSX.
2. `Export` the whole canvas as PNG at 72 dpi (`targetType: CANVAS`); the image origin is the top-left
   artboard corner, so page *k* is a 595×842 crop at that artboard's offset.
3. Pull each Figma frame with `get_screenshot` at ~842 px and build side-by-side images.
4. Read exact properties (`GetVisualAppearance`, `GetTypographyMetrics`, `GetObjectStructure`) for any
   object that looks wrong — measure, don't guess.
5. Per-layer vertical offset (the measurement behind the pixel-align work): for every text layer in
   `BAKED_FIGMA_META` crop its box (+10 px padding) from the Figma screenshot and from the Illustrator export,
   reduce each to a row profile (sum of |pixel − median background| per row) and find the integer shift in
   −9…+9 px that minimises the difference. At 72 dpi this is accurate to about ±1 px.
Pitfalls: `CapturePreview` renders artwork only (never native dialogs such as the JSX alert — ask the user for a
screenshot of it); `ReplaceFont` with identical find/replace is a handy "how many frames use this font" probe;
`FindObjects` with `searchText` is the quickest check for stray duplicate text frames.
