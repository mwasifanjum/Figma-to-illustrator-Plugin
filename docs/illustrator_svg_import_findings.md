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

## 8. How to reproduce a comparison (the method that found most of these bugs)
1. Export from the plugin; open the `.svg` in Illustrator (raw) and/or run the JSX.
2. `Export` the whole canvas as PNG at 72 dpi (`targetType: CANVAS`); the image origin is the top-left
   artboard corner, so page *k* is a 595×842 crop at that artboard's offset.
3. Pull each Figma frame with `get_screenshot` at ~842 px and build side-by-side images.
4. Read exact properties (`GetVisualAppearance`, `GetTypographyMetrics`, `GetObjectStructure`) for any
   object that looks wrong — measure, don't guess.
Pitfalls: `CapturePreview` renders artwork only (never native dialogs such as the JSX alert);
`ReplaceFont` with identical find/replace is a handy "how many frames use this font" probe.
