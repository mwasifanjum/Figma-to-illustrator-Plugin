# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added - Affinity: exact font names (2026-12-12)
- Affinity opens a font only by its exact PostScript name, which Figma's plugin API never reports, so the export guessed it (family without spaces + style). The plugin now asks Figma for each font's name during an Affinity export, which is right for static fonts. Variable fonts can still differ ("PP Hatton" is really `PPHattonVariable-Light`) and open in another weight.
- New optional "Font names for Affinity" section on the Affinity tab. For a font that opens wrong, press **Read my fonts** once and choose your fonts folder (Windows: `C:\Windows\Fonts`). The plugin reads each font file's real PostScript name and every variable-font named instance, remembers them, and uses them from then on. Figma's plugin window cannot query installed fonts directly, which is why the folder pick is needed.
- An advanced typed override (`Family, Style = PostScriptName`) remains for any font still wrong. Order of precedence: typed name, scanned file name, Figma's name, old guess. After an export the section lists the fonts used and where each name came from.

### Fixed - text in bottom/centre-aligned auto-layout blocks came out shifted, clipped or overlapping (2026-12-12)
- The plugin measures a text box's trimmed size by temporarily detaching it from its auto-layout parent. When that parent hugs its content and sits bottom/centre-aligned in ITS parent, detaching shrank and moved the parent, so the text's measured position jumped (130 px for an intro paragraph, 76 px for a tagline note). The export then placed the text in the wrong spot, clipped it, or laid two notes on top of each other. The measurement now subtracts the parent's movement and falls back to the untrimmed box if the result is implausible.
- Checked on the MediVerse frame: the four affected texts now bake at their Figma positions and render without clipping or overlap in Illustrator.

### Changed - Illustrator: one script does everything, vertical alignment included (2026-12-10)
- Center and Bottom vertical text alignment are now applied by `01-finish-in-illustrator.jsx` (a temporary Illustrator Action per tagged frame, ported from FramePort). `02-select-center-align.jsx` and `03-select-bottom-align.jsx` are no longer in the ZIP.
- If a frame fails, it keeps its tag, is left selected, and the summary says how to set it by hand.
- Tested in Illustrator: 15 of 15 centred frames on a real export; Center and Bottom both confirmed by measurement in a test document. Windows only.

### Changed - Illustrator script renamed to `01-finish-in-illustrator.jsx` (2026-12-07)
- Was `01-create-artboards-and-merge-text.jsx`. It now also applies fonts, styles, swatches and editable effects, so the old name suggested it could be skipped. Same script, same steps; older exports keep the old name and still work.

### Fixed - Illustrator: export hung forever on a frame with a large layer blur (2026-12-07)
- A group with Layer blur 308 and noise (2535 x 802 pt) stalled the export at "Segment text & vectors (1/1) 100%" with no error. Its render area is much larger than the shape, and baking it to a PNG at 300 DPI asked Figma for roughly 200 megapixels, which never returns.
- PNG bakes now go through `capRasterScale`: at most 8192 px on a side and 40 megapixels, and 12 megapixels for a node with a large blur. Placement uses point sizes, so only the resolution drops (a soft blur shows no difference). Normal full-slide images at 300 DPI (about 36 MP) are unchanged.
- Found while testing the Figma Bridge. Confirmed on the real frame: the export now completes.

### Fixed - Illustrator: frames with an inner shadow stay editable (2026-12-06)
- With "Editable effects" on, a frame, component or instance with an inner shadow was exported as one image, labels included.
- It now stays editable when it has a single opaque solid or gradient fill and no stroke: the export copy moves the fill to a background rectangle that carries the inner shadow; drop shadow and blur stay on the whole frame. The original layers are not touched.
- Confirmed by a real plugin export of the showcase with the effects on its three frames: after the script, only the photo is an image, labels are text, and the render matches Figma.

### Fixed - Illustrator: centred and right-aligned labels shifted sideways (2026-12-06)
- The SVG names Arial and gives the line's left start as measured with the real font, so Illustrator anchored centred / right-aligned point text on Arial's width ("Add to bag" landed 2.9 pt left).
- The script now anchors such text on Figma's box (centre or right edge), when it is unrotated and the frame holds the whole layer text. Jumps over 35% of the line width are ignored.
- Confirmed by a real export: all four centred labels land on Figma's centres, and the two right-aligned ones ("In stock" was 3 pt left) on their right edge.

## [4.0.0] — 2026-12-06

Affinity live effects.

### Fixed - Affinity gradient direction; gradient cards keep live shadows (2026-12-06)

- Every vertical or diagonal gradient exported left to right (the walker reads `gradientHandlePositions`, which the plugin API does not have). Direction now comes from `gradientTransform`; radial gradients are centred correctly but stay circular.
- A frame whose only fill is an opaque linear gradient keeps a live shadow instead of becoming a picture. Radial cards stay pictures.
- Checked with the plugin's functions on test shapes, compared in Affinity against Figma. Plugin exports confirmed the gradient cards and the vertical, diagonal, angled and square radial directions.

### Fixed - Shadow spread on frames with "Clip content" off (2026-12-05)

- Figma draws no spread there; the Affinity export applied it, so a negative spread weakened the shadow. Both switch positions.

### Added - "Editable effects" switch for Affinity (2026-12-05)

- On by default (live shadows, as below). Off: shadows on rectangles, ellipses and cards with an opaque fill become pictures rendered by Figma (drop behind, inner over the background); shapes, cards, children and text stay editable. Text and group shadows stay live. Each shape or card is grouped with its shadow pictures (not the page frame itself).
- Checked: the shadow functions on copies of three test screens in Figma (text layers unchanged, near-identical look) and placement in Affinity from a mocked run. A plugin export of those screens with the switch off, opened in Affinity, matched Figma, and again after grouping (nested groups included).

### Fixed - Affinity shadows closer to Figma (2026-12-05)

- Live Drop/Inner shadows are sized at 1.2 x Figma's blur radius, which is how Affinity matches Figma.
- Several drop shadows, or a negative spread, on a solid rectangle, ellipse or frame are rebuilt as copies behind the shape (Affinity kept only the last shadow). Text with several drop shadows gets copies too.
- Outline-only rectangles and ellipses with a shadow import as images (Affinity showed the shadow inside the outline).
- Cases Affinity cannot draw live now import as images with the shadow baked in: positive spread, two inner shadows, rotated, flipped or see-through shapes, frames without a solid background.
- Shadows on vector shapes (star, line, boolean, vector) were silently lost; those layers are now images.
- A see-through fill on a stroked shape (or on a component background) exported solid; fill and stroke are now separate shapes.
- Rectangles and plain ellipses crossing a "Clip content" frame edge are now cut there (ellipses along their curves). A cut shape loses its drop shadow; cut corners are square; gradient ellipses, text and groups of effects are not cut.
- Done in this plugin only; the FramePress source is unchanged (`engine/build-engine.js` adds a hook while bundling).
- Checked: a plugin export of 52 effect frames, opened in Affinity and compared with Figma.
- Known limits: a shadow clipped by a nested frame is not clipped; a rasterised shadow with a Screen or similar blend loses that blend.

## [3.6.0] — 2026-12-05

Includes every entry below down to [3.5.0].

### Performance - pattern-heavy decks: script 245 s -> 15 s (2026-12-05)
Illustrator finds items by position, so indexing a big collection is quadratic. The JSX walked `document.pageItems` (28,000 items on a 16-page
deck with an outlined pattern) three times, one of them building a list nothing used, and visited groups repeatedly. Groups are now collected once
via layers -> `groupItems`. Same deck before/after: identical item counts, all 130 text objects and all 16 page renders.

### Fixed - CMYK exports skipped everything after the conversion; masked art came in see-through (2026-12-05)
- The CMYK conversion is now the very last step of the JSX, so centre/bottom tagging (`02`/`03` scripts), composer pre-selection and the summary
  counts work in CMYK again (run end to end on a copy of a real 16-page design: 6 centre + 1 bottom tagged).
- Figma alpha masks with a grey fill are painted white, because Illustrator reads them as luminance masks (content was ~15% see-through).
  Clip paths created from masks no longer carry a fill.
- A real 16-page design exported with Editable effects off showed no regressions against Figma.

### Fixed - stroked layers that export as images (verified on a re-export)
With "Outline strokes" on, a layer destined to be a PNG was still outlined: the image landed behind the frame background and only the bare
stroke showed. Image layers are now left untouched.

### Changed - Editable effects, harder cases (FX 29-52; verified on a 52-frame export)
- Layer blend mode and opacity move to the effect wrapper group; a clipping parent frame is re-created in the SVG (Figma drops it once the
  effects are stripped).
- Now rasterized because Illustrator cannot reproduce them: hollow shapes with a hidden-behind shadow, groups whose children cast shadows, inner
  shadow on shapes with holes or several parts.
- The toggle is labelled "Editable effects".

### Fixed - editable effects missing from CMYK exports
The effect step ran after the CMYK conversion; after `doc-color-cmyk` Illustrator reports no active document to the running script, so the step
was skipped. It now runs before the conversion (verified on a real CMYK re-export of the 28 test frames: 25 layers editable, and again at 1.5x scale).

### Fixed - found with the effect test frames (verified on a re-export of the 28 frames)
- "Outline strokes" mis-placed centre/outside strokes (by half/all of the stroke width; rotated ones too), and shapes inside groups depended
  on that same workaround: `outlineStroke()` drops the node position for grouped nodes. The position is now composed from the node transform and
  the stroke offset measured on a 0,0 copy (26 plain/grouped/nested/rotated cases checked in Figma).
- Rasterized layers whose PNG spills past the node (shadows, blur, outside strokes) were squeezed into the node box; they are now placed over
  the render bounds. Affected exports with or without the editable-effects toggle.

### Added - Illustrator "Editable effects" toggle (verified on a real 28-frame export)
Off by default. Drop shadow, inner shadow and layer blur are rebuilt in the JSX as editable Illustrator appearance instead of PNGs; noise,
texture, glass, shader, background blur, progressive blur and the cases listed in pipeline reference Part 13 are still rasterized. Verified on
28 Figma test frames (recipes on drawn shapes, and 8 frames through real Figma SVG -> Illustrator import -> the plugin's script step).

- Affinity: re-vendored the FramePress engine (FramePress 9aa499a): text is placed from Figma's own line baselines (centre/bottom, mixed sizes, Auto line height, wraps, overflow), real nested bullet/numbered lists, paragraph spacing, clipped text, quarter-turn pill labels, gradient shapes, export-notes.txt.
- Illustrator: Center/Bottom boxes are placed from Illustrator's own alignment rule; per-line leading is set to Figma's exact line pitch (`nly`, `fixLinePitch`). Verified on a fresh 37-frame export (see below).
- Pixel-align text boxes is now always on (toggle removed); CMYK Affinity export fixed; panel warnings are yellow; no `export-notes.txt`. Details below.

### Changed — "Pixel-align text boxes" toggle removed; pixel-align is always on (2026-11-16)
It was on by default and verified (±1 px on 37 test frames and real decks), so the option only added a way to get worse results. `ui.html` now always
bakes `PIXEL_ALIGN_AREA_TEXT = true`; the JSX flag itself is unchanged.

### Changed — panel messages: yellow warning style, no notes file (2026-11-16)
New `.message.warning` (lemon yellow, `--notice`, hue ~55 — distinct from the orange Illustrator accent and the green Affinity accent). Red is now
only for real errors. Warnings: low-DPI images (scan result, post-export summary, "Export Anyway" prompt), missing fonts, and an Affinity export
that finished with "no native equivalent" notes. The `export-notes.txt` file is no longer written into the Affinity zip (engine `dist-writer.js`
and the spliced block in `ui.html`; re-apply if the engine is re-vendored).

### Fixed — Affinity CMYK export failed: 'Unsupported ICC profile ""' (2026-11-16)
`code.js` passed `iccProfile: ""` to the FramePress engine, which has no default and throws for CMYK. It now passes the built-in `FOGRA51`
(PSO Coated v3) when CMYK is selected, and `manifest.json` allows `https://registry.color.org` (where the engine downloads the profile once and
caches it in IndexedDB; the host sends CORS `*`). Not yet run end to end in Figma — the manifest change needs the plugin re-imported/reloaded.
A profile picker in the UI is the obvious follow-up if FOGRA51 is not the right default.

### Verified on export 24 (37 test frames) — 2026-11-16
All 37 frames vs Figma (row-profile best fit, 1:1 renders): vertical offset 0 px on 21, ±1 px on 16, horizontal 0 px on all; wrap of case 23 matches
Figma's line ends (52/113/171/225); lists carry bullets/numbers; Center/Bottom boxes (06, 07, 25) 0 px. One miss found and fixed: case 19 (heading + sub +
body, 8 pt paragraph spacing) had the subhead 7 px and the body 16 px too low — `fixLinePitch` set each line's leading to Figma's full baseline pitch,
which already contains the paragraph spacing, while the script also applies it as `spaceAfter`, so it counted twice. Paragraph-start lines now get
`pitch − spaceAfter`. Proven live on the exported document (frame 19 residual 2819 → 657) before editing the source; NOT yet re-exported end to end.

### Verified on export 20 (37 test frames) — 2026-11-15
Lists (29, 35, 36, 37), mixed first lines (22, 23), rotated 90° (26) and rotated −8° (27) all land within 0–1 px of Figma; mixed-size 08 went
from 4 px low to 1 px. Two follow-ups found and fixed in the same session: (1) nested list level was read one range early (paragraph
start offsets now come from the text, not `characters.length`); (2) **wrap fidelity** — case 23 wrapped one word differently from Figma
(same line count, different break). `code.js` now bakes each text's per-line end offsets (`meta.nle`, from Figma's own one-tspan-per-line SVG)
and `fixAreaWrap` nudges the box width (±0.5…4 %) until every line ends where Figma's did, restoring the width if none matches
(verified live on case 23: −1 % reproduces Figma's line ends 52/113/171/225 exactly).
Line-end data is now computed in the panel (`bakeLineEnds`, from the FINAL SVG whose ids carry the same frame prefix as the meta keys; the first
attempt in `code.js` matched nothing because the ids were not yet prefixed there). Export 23 carried it for 39 of 40 layers, but `fixAreaWrap`
still changed nothing in the real run although the same function works on a drawn document; Illustrator composes text lazily after the font
swaps, so the step now does one `app.redraw()` first and reports "Line-break match: checked / adjusted / could not match" in the alert when
anything could not be matched (always) or with `SHOW_DIAGNOSTICS`. Real cause found by running the exported script on a fresh copy of the SVG
with per-frame logging: the wrap step skips *overset* text, and case 23's box was still too short when it ran (the overflow step came later), so
it was skipped. Order is now overflow fit → wrap fit → overflow fit again, and list frames are excluded (their inserted markers shift every offset).
Verified end to end on the fresh copy: "checked 31, adjusted 1, could not match 0"; case 23 now breaks exactly like Figma (52/113/171/225).

### Fixed — Illustrator: list bullets, first-line-mixed boxes, rotated-90° offset (2026-11-15, verified on export 20)
- **Lists:** Figma's SVG export drops list markers, so bullets/numbering and the hanging indent were lost. `code.js` now bakes `meta.lists`
  (type, indentation level, list spacing per range); the JSX (`applyListMarkers`) inserts "marker + TAB" at each list paragraph, sets a
  hanging indent and a tab stop, and applies the list spacing. Measured on Figma lists at 12/16/32 px: text starts 1.5 em from the box
  edge, bullet ~0.44 em, each nested level +1.5 em; ordered lists use 1. / a. / i. per level. Prototyped live at 16 px: bullet and text
  x-positions land on Figma's to the pixel.
- **Pixel-align for mixed sizes inside the first line** (cases 22, 23): the probe keeps only the first line and turns every character
  into an "I" (each keeps its size), so the tallest run sets the baseline. Verified live: identical to the H probe where that is valid,
  and different (correctly) where a huge word sits in the line.
- **Rotated boxes rotate about Figma's node origin** instead of the box's own corner, so the box's small placement offset rotates with the
  text (the 90° frame was 3 px off in both axes while −8° happened to cancel).

### Fixed — Illustrator: overflow, rotated and mixed-size text (found with test frames 19–34; verified on a re-export, 2026-11-15)
Re-export result vs Figma: mixed-size cases 19/20/21/24 went from 3–5 px low to 0–2 px, the −8° paragraph matches (0 px), the overflow
box shows all its lines. Still open: first-line-mixed boxes (22, 23) stay skipped by design, rotated 90° is ~3 px off, bullets are not carried.
Measured on the "Pixel-align test cases" Figma file (34 frames) against Illustrator:
- **Overflowing text boxes lost their last lines** (fixed-height Figma box, too much text: Figma draws all 6 lines, Illustrator's
  area type hid the 6th). New step `fitOversetAreaText` (after fonts, before pixel-align): Illustrator's `lines` only counts visible
  lines, so "last visible line ends before the text ends" = overset; the box grows line by line until everything shows (top-aligned
  grows downward, centre/bottom keep their edge). Verified live that growing `textPath.height` keeps the top fixed and reveals the lines.
- **Rotated multi-line text lost its rotation** (e.g. 90° and −8° paragraphs came out horizontal). `rebuildAsAreaText` now re-applies
  `meta.rot` (negated, Illustrator rotates counter-clockwise) about the box's top-left. Verified live on the −8° frame: matches Figma.
  Rotated boxes are excluded from pixel-align and the overflow fit.
- **Pixel-align now handles mixed-size boxes whose first line is a single style** (heading + body in one box, small eyebrow line above
  a big title, …) instead of skipping every mixed box; boxes with a different size *inside* the first line are still skipped.
- Known, not fixed: Figma list bullets are not carried into Illustrator (the text imports without bullets/indent).

### Changed — Affinity: re-vendored the FramePress engine (2026-11-15; a 15-page brochure export matches Figma, best-fit offset 0 px on all pages)
Rebuilt `engine/dist-writer.js` (and the spliced block in `ui.html`) from FramePress Pro's current source
(`node engine/build-engine.js`). Brings in FramePress's IDML fixes: first line of top-aligned text frames moved up by
`(lineHeight − (ascent − descent)) / 2` using the font's own metrics so the first baseline matches Figma (was ~5 pt low on
13 pt text, ~9 pt on a 26 pt caption), and Figma underline / strikethrough are now written (`Underline` / `StrikeThru`).
The scene walker (`code.js`) was unchanged. Font metrics were already resolved before IDML export in this plugin.

## [3.5.0] — 2026-11-15

### Added / Changed — v3.5 (Illustrator path, panel UI)
- **Pixel-align text boxes is now ON by default** (still a checkbox in Options). Verified against Figma on two decks
  (a 15-page brochure and a 14-slide deck + a 130×45 mm label) and on 18 purpose-built test frames
  ("Pixel-align test cases": sizes 7–80 px, left/centre/right/justified, line-height %/px, vertical Center/Bottom,
  mixed weights/sizes, tracking, paragraph spacing, auto-layout, nested + opacity). 15 of 18 cases within ±1 px of
  Figma; vertical Center/Bottom cases need the companion Align script (manual step), mixed-size boxes are skipped
  (known limitation, offset grows with the number of lines).
- **Shorter script alert.** The final "Done!" alert now shows artboards, colour mode, styles, swatches, total time and
  the vertical-align action list. The per-stage timing, merge-loop breakdown, pixel-align counts and the unnamed-colour
  note moved behind `SHOW_DIAGNOSTICS` (top of the timing block in the JSX template; set to `true` when reporting a slow
  or wrong run). A pixel-align *failure* is always shown.
- **Fixed:** text layer opacity lost on rebuilt text (60% text came back at 100%) — the layer's own opacity is folded
  into `meta.fo` (`code.js`). **Fixed:** narrow justified boxes ended up to 3.6 pt short of Figma's right edge — the
  box width is now the widest of full / ¾ / ½ / ¼ that keeps Figma's line breaks. **Fixed:** boxes mixing weights of the
  same family and size (Regular + Bold) were skipped by pixel-align; only a different size or family is skipped now.
- **Panel UI:** version shows v3.5; the logo is the white tile with a black mark in both themes (light mode adds a thin
  outside ring so it stays visible); the header reads "Figma to Illustrator / Affinity" with both names in the same weight.
- A standalone backup of the previous release is kept in `Export_to_Illustrator_Figma_Plugin_v3.1.1_BACKUP/`
  (original UI, commit 11bc5c6).

### Fixed — Illustrator: stroke-only outlines no longer get a fill swatch (2026-11-15)
On the 130x45 mm label frame the "Made in EU" pill lost its stars and text: the stroke-only outline Figma draws on top of the frame inherited the frame's fill swatch (`recordColorMapping` records a STYLE binding even for NoColor; Pass 3 forces `filled = true`) and painted a solid blue pill over the content. Pass 1 now skips the fill binding for a plain `PathItem` whose `filled` is false (CompoundPathItem handling unchanged). A re-export showed that alone was not enough: Pass 3 also set `filled = true` for the item's *stroke* assignment, giving the outline Illustrator's default white fill (white pill over the stars). Pass 3 now forces `filled = true` only for `fillColor` assignments. Pixel-diff of that frame vs Figma: positions exact (best shift 0,0), fonts/sizes all match; this was the only visible content difference.

### Fixed — Illustrator: justified text boxes no longer ~1% narrower than Figma (2026-11-15)
Justified area-text boxes were built 1.01% narrower than Figma (a one-font wrap hypothesis), leaving every justified line ~9 pt short of Figma's right edge on a second deck (Inter Light 36 pt: box 909 → 899.8, measured via COM). The JSX now tries Figma's real width and keeps it only if every line breaks at the same place as at the shrunk width (live-checked on that deck: identical 6-line wrap at 909/912/915/903; re-export confirmed right edges 1792 vs Figma 1792–1793).

### Fixed / Changed — Illustrator (SVG + JSX) path: nested frames, fills, masks, effects, and a 13× faster JSX (2026-11-14)
Diagnosed on a real 15-page deck (frames nested in `Section › Frame`) by comparing every Figma frame with
the live Illustrator result through the Illustrator MCP. Full root-cause write-ups:
[docs/pipeline_fidelity_reference.md](docs/pipeline_fidelity_reference.md) Parts 9 and 11, and the live-tested
import facts in [docs/illustrator_svg_import_findings.md](docs/illustrator_svg_import_findings.md).
Everything below was checked against exported SVG/JSX and a live Illustrator; **items marked ⚠ have not been
re-run end to end from inside Figma.**

**Performance**
- **JSX 339.9 s → 25.3 s** on the test deck. ~311 s of the old run was `updateProgress()` calling
  `app.redraw()` (whole-document repaint) from the merge loop thousands of times; the real text work was
  ~17 s. The merge loop's progress updates are now throttled (750 ms) and no longer call `app.redraw()`.
- **New diagnostics in the JSX "Done!" alert:** a per-stage **Timing** list and a **Merge-loop breakdown**
  with counts (groups scanned/skipped, point vs area text layers, fragments merged).
- A "Fast script run" option was built, measured (≈4 s / 1 % saving — the swatch passes were never the cost)
  and **removed**. Still open: 7,204 text layers are visited for 224 real ones (re-visited per wrapping group), ≈13 s.

**Wrong positions / missing text (nested frames)**
- Text metadata was measured on a clone but offset by the *original* frame's absolute origin → area-text boxes
  thousands of points off-artboard, page numbers at the left margin. Now uses the clone's own origin (`code.js`).

**Wrong colours / fills**
- Swatch poisoning: nameless shapes inherited a page-level `__SWATCH_` tag and the first item defined the
  swatch colour (page backgrounds turned navy, navy content vanished). Inheritance is now nearest-named-ancestor
  only, plus a colour-consistency guard (`ui.html`, `applyNamedStylesToAll`).
- Clipping paths were force-filled with the page swatch → light/white boxes behind clipped text blocks.
  Clipping paths are now skipped in the colour-binding passes. ⚠ (verified on a real run: boxes gone, difference
  vs Figma roughly halved on pages 5, 6, 13)
- Text `fill-opacity` was ignored by Illustrator (muted captions at full strength). Mirrored to `opacity` in the
  SVG and baked as `meta.fo` for the JSX.

**Missing / mis-placed artwork**
- Outline Strokes outlined the stroke of **mask** nodes; the copy became a second mask and clipped the portrait
  (page 14) to a 1 px ring. Mask nodes are skipped.
- Rotated/flipped raster layers were placed from unrotated SVG attributes (page 3 background landed off the
  page). They now use the visual bounding box.
- The mask → clipPath conversion deleted every non-image child of a mask group (page 6 "ALIGN · BUILD ·
  DELIVER"). Remaining children are kept.

**Effects**
- Pure-vector nodes are no longer rasterized just for a **blend mode** — Illustrator imports `mix-blend-mode`
  natively (verified). Page 4's Color-Dodge lines and page 8's Multiply icons stay editable vectors with the
  right look.
- **Background-blur** nodes are baked **with the pixels behind them** (`exportNodeWithBackdrop`), instead of a
  flat isolated render. ⚠ Not yet verified in a live Figma export.

**Investigated, deliberately not shipped**
- *Real font names in the SVG.* Static fonts import correctly, variable fonts do not (default instance /
  wrong weight; risk of the axis lock) and the plugin can't reliably detect variable families. Built, then
  removed. The Arial placeholder + JSX font pass stays. Details and the full test table:
  [docs/illustrator_svg_import_findings.md](docs/illustrator_svg_import_findings.md).
- *Text boxes in SVG* (`inline-size`, `shape-inside`, `foreignObject`): Illustrator ignores all three.

**Known remaining differences (this deck):** multi-line (area) text sits ~3–5 pt lower than in Figma
(headlines/body on pages 4, 7, 13, 14); page 14's photo fade shows a lighter band; frosted-glass look
unverified (⚠ above).
- *Measured (row-profile match vs Figma, 224 text layers):* point text (169 layers) is within ±1 px; only the
  55 rebuilt area-text layers are low, 0–5 px growing with font size (~4.4 px at 56 pt).
- ⚠ **Opt-in "Pixel-align text boxes (experimental)"** (default OFF; `PIXEL_ALIGN_AREA_TEXT`): reads Figma's
  exact first-line baseline from the SVG-imported fragment before the rebuild, measures the rebuilt frame's real
  baseline on a throwaway point-text duplicate after fonts/leading are final, and nudges the box by the
  difference (guarded: ignores shifts > 12 pt, any failure leaves the frame untouched; the alert reports moved /
  aligned / skipped / failed). **Written without being able to run ExtendScript — untested until a live run.**
  - *First live run (2026-11-14): all 55 area boxes reported "failed" and the throwaway probes were NOT removed*
    (55 stray point-text duplicates left in the document, found via the Illustrator MCP: pairs of text objects
    with the same top-left, one narrower). The convert step evidently works; the baseline read and/or the removal
    did not. The pass now removes probes explicitly, sweeps leftover point-text siblings with identical contents,
    and the alert reports the failing stage + first error messages. Still unverified.
  - *Second live run:* clean (no leftovers) but still 55/55 "notPoint": `convertAreaObjectToPointObject()` does not
    return usable point text on this install (kind stayed AREATEXT). The probe now **duplicates the area frame, sets
    its text to "H", outlines it and reads the outline's bottom edge** (an "H" sits on the baseline) instead of
    converting; frames whose segments differ in font/size are skipped (segments that differ only in line-height
    are fine). **Third live run — VERIFIED:** alert "moved 54 (max 4.97pt), skipped 1, failed 0, probe cleanup
    problems 0", run still 25.3s. Re-measured against Figma (row-profile match, 55 area layers): mean offset
    **+1.64px → −0.13px**, layers at exactly 0px **11 → 45**, 56pt headlines **+4.43 → −0.14px**, 14pt
    **+2.15 → +0.23px**; point text unchanged (169 layers, median 0px). No stray duplicates left (checked via the
    Illustrator MCP). The one skipped layer (page-3 80pt headline, two segments differing only in line-height)
    stayed at −6px; the skip rule was then narrowed to size/font differences. **Fourth live run — VERIFIED:**
    "moved 55 (max 5.90pt), skipped 0, failed 0, cleanup problems 0", 25.3s; all 55 area layers within ±1px of Figma
    (mean −0.02px, 46 at exactly 0px), the page-3 headline −6px → 0px, point text unchanged (169 layers within ±1px).
    Note for testing: Figma keeps a plugin's UI loaded while its window stays open — close and reopen the plugin
    after editing `ui.html` or an export will silently use the old script.
    The option remains opt-in (default OFF); candidate to make default-on after one more clean run.
    Pitfall recorded: `convertAreaObjectToPointObject()` does not yield point text here; the outlined-"H" probe does.

### Changed — Affinity export now runs on the FramePress engine
The Affinity target no longer uses this plugin's own scene walker + IDML writer. Those kept producing
layout gaps and rasterizing many text layers to PNG; the sibling plugin FramePress Pro had already
solved both, so its walker (`buildIDMFromFrames`) and IDML writer (`generateIDML`) are vendored here.
- **How it is wired.** `Export_to_Illustrator_Figma_Plugin/engine/build-engine.js` bundles FramePress's
  plugin-thread half into `code.js` and its writer half into `ui.html` (between `FP-ENGINE:BEGIN/END`
  markers). Re-run `node build-engine.js [path-to-FramePress]` to update; the bundles are committed.
  New messages: `fp-affinity-extract` → `fp-extracted` (document), `fp-png-fallback`, and the shared
  `FULLRES_GET_TARGET` / `FULLRES_IMPORT`.
- **Output.** `<DocName>_IDML_Affinity_Package.zip` containing the `.idml` plus a `Links/` folder, exactly
  as FramePress writes it. One page per frame, actual size.
- **Outline strokes / Outline text are hidden for Affinity** (the engine keeps strokes and text native).
- **Size / Custom width works for Affinity via scaling at export.** Each frame that needs scaling is cloned onto a
  temporary page and `rescale()`d (children, strokes and font sizes together), the clone is what gets walked,
  and the clones are deleted when the export finishes. Same unit semantics as Illustrator (Figma px × scale = pt).
  Originals are never touched. Unverified against a real deck; if text metrics drift at odd scales, export at 1x.
- **Replace with higher-res…** appears on borderline / too-low rows of the DPI preflight (Affinity only).
  It links a full-resolution original to the layer using FramePress's own store (tiles on a separate
  page + `fpFullRes` plugin data), so both plugins see the same link. The scan then judges the layer by
  the linked file's pixels.
- **Fonts.** Real per-font metrics are fetched so line spacing matches Figma. New allowed domains:
  `api.fontsource.org`, `cdn.jsdelivr.net`, `gwfh.mranftl.com` (best effort; the writer falls back to
  estimates offline). Only font names are requested.
- **Switch.** `USE_LEGACY_AFFINITY` in `ui.html` routes Affinity back through the previous in-house
  pipeline (its code is untouched).
- **Not yet verified in Figma/Affinity**: the writer was exercised standalone in a browser (a synthetic
  page produced a valid package) but the full plugin path needs a real Figma run.

### Changed — Panel UI restyled to match the sibling plugin FramePress Pro
Same design language as FramePress: Geist / Geist Mono, flat hairline-separated sections, 28px
compact controls, sliding-thumb segmented control, a bottom dock (summary chips → progress bar,
primary action), an appearance popover, `data-tip` tooltips, sheet-style modals, and the same token
names (`--bg/--panel/--raised/--field/--line*/--fg*/--accent*`) in both dark and light.
- **Theme:** Auto (follows Figma via `showUI({ themeColors: true })`) / Light / Dark, chosen in the
  header's appearance popover and remembered through `figma.clientStorage` (a plugin iframe has no
  reliable `localStorage`). New `ui-ready` / `set-ui-theme` messages in `code.js`.
- **Theme/target switches snap instead of fading** (deliberately *not* FramePress's blanket
  `html.theming * { transition … !important }` color fade): that fade left parts of the panel stuck in
  the old dark colors in Figma, because mask-based icons, the masked chip strip and children inheriting
  `currentColor` from a mid-transition parent don't always repaint. A switch now suppresses all
  transitions for a frame (`html.no-anim`), applies the colors, and nudges the root to force a full
  repaint; it also fires when Figma flips its own light/dark class in Auto. Cleanup has a timer
  fallback because `requestAnimationFrame` doesn't run while the window is hidden. Verified with a
  scripted stress test (rapid manual switches, Auto flips, mixed theme+target) checking computed colors.
- **Number fields behave like FramePress's:** drag a field's label to scrub the value (Shift ×10,
  Alt ×0.1), hover for stepper arrows (hold to repeat, Shift ×10), Shift/Alt+Arrow keys, and the
  Grid layout fields ("Frames per row", "Gap spacing") now have linked filled-track sliders. The
  custom-width field gets the same scrub/steppers and respects its unit-dependent step and minimum.
  All changes go through real `input`/`change` events, so the dock summary and DPI-disarm listeners
  still fire.
- **Accent still follows the export target** (Illustrator orange / Affinity lime) via
  `html[data-target]`, tuned separately for light and dark so accent text clears contrast; the old
  JS that poked `--accent` onto `<body>` and regenerated a chevron data-URI is gone.
- **New:** dock summary chips (frames · color · DPI · size), a header tag showing the target's output
  format, one-line descriptions on the three option switches, a collapsible "What gets exported".
- **Manifest:** `networkAccess` now also allows `fonts.googleapis.com` / `fonts.gstatic.com` for the
  Geist fonts (with a `reasoning` string). If the fonts can't load the UI falls back to Inter/system.
- **Fixed:** on the Affinity tab the export button flipped back to "Export Selected as SVG" whenever
  the selection changed while it was enabled (`disarmExport` hard-coded the Illustrator label).
- All element IDs the panel script depends on were kept; verified by script that every
  `getElementById` still resolves.

## [3.1.1] - 2026-09-24

### Fixed — Illustrator/SVG+JSX path: rotated labels, mis-sized characters, gap spacing
All found on a real restaurant-menu export (`node-id=1224-4262`), diagnosed live via the
Illustrator MCP and — for the gap-spacing chain, once static reading stopped being enough — a
temporarily re-enabled `logMsg` (normally a no-op, stubbed for performance; briefly pointed at a
real `debug_log.txt` next to the running script, then reverted once root-caused) plus a live
write-then-read-back probe on a real character's leading.

- **A rotated single-line label (a menu's sideways "STARTERS"/"MAINS"/"DESSERTS"/"DRINKS" section
  headers) rendered as a vertical stack of individual letters instead of one rotated line.**
  Root cause: `injectTextMetadata` (code.js) built every text node's baked `w`/`h`/`x`/`y` from
  `tn.absoluteBoundingBox` — Figma's page-space AABB **after** rotation is applied. For a
  90-degree label that's the rotated footprint (narrow × tall), not the node's real local
  (wide × short, pre-rotation) size, and nothing in this metadata path read `rotation` at all
  (unlike the Affinity/IDML path's `walkFrameElement`, which already does the equivalent
  `atan2`-on-`absoluteTransform` computation for shapes). This corrupted two things at once: the
  box the JSX would rebuild (4pt wide for "starters", wrapping one letter per line), and the
  `isSingleLine`/`isPoint` classification a few lines later, which also read `abs.height` — a
  short single-line label's *rotated* AABB height reads as tall, so it was misclassified as
  multi-line Area Text and routed into `rebuildAsAreaText` (which discards the original SVG-
  imported frame and rebuilds an unrotated box from scratch) instead of staying Point Text (which
  the merge script leaves untouched, including whatever rotation Illustrator's own native SVG
  import already applied correctly). Fixed by computing `rotDeg` from `tn.absoluteTransform`
  (same matrix convention already proven for the Affinity path) and, when rotated, feeding the
  `isSingleLine` check and the final baked `x`/`y`/`w`/`h` from the node's true local size
  (`tn.width`/`tn.height`) and its local origin's mapped page position instead of the rotated
  AABB. Correcting the classification alone fixes the common single-line-label case with no JSX
  changes needed. A rotated node that genuinely needs Area Text (multi-line) will now at least
  get correctly SIZED/POSITIONED local geometry baked in, but `rebuildAsAreaText` still doesn't
  apply rotation itself — no real rotated multi-line case has been found yet, and getting
  Illustrator's `rotate()` pivot/sign convention right needs a live test case to verify against
  (left as a known, explicitly-flagged gap rather than guessed at blind).

- **Individual characters inside dietary-tag abbreviations (and adjacent heading words) rendered
  at the wrong, larger size** — e.g. "Farro" → "**F**arro", "Roasted" → "**R**oasted", "(DF, VE)"
  tags with one oversized letter. Root cause: `resolveSegmentStarts()` (ui.html) already does a
  content-search to correctly re-locate each Figma style segment inside the merged Illustrator
  text, but any segment whose own text is shorter than 2 characters (after stripping leading
  whitespace) skipped that search entirely and fell back to `adjustSegIndexForShift()` — the OLD
  arithmetic index-shift estimate this same function's own header comment already documents as
  proven unreliable and superseded. Real menus commonly style dietary-tag abbreviations
  letter-by-letter ("G","F","V" etc. each their own 1-character segment — confirmed directly in
  the raw pre-merge SVG import, where each letter landed in its own tiny text group), so this
  fallback was reachable far more often than the "should be rare" comment assumed. Fixed by
  propagating from the previous segment instead: segments within the same Figma text node are
  always contiguous in Figma's own character-index space (insertions only ever happen at
  merge-fragment gaps *between* different nodes, never between two segments of the same node), so
  once segment *i-1* is resolved to a real position, segment *i* must start exactly
  `(segs[i-1].end - segs[i-1].start)` characters later — a direct, guaranteed-correct propagation
  that needs no guessing, unlike either the too-short/ambiguous search or the old global
  arithmetic tracker. The arithmetic fallback is now only reachable for an unresolvable *first*
  segment (no predecessor to propagate from), which was already its documented scope before the
  content-search fix superseded it for everything else.

- **Heading→body and dish-to-dish paragraph gaps were inconsistent, then too small, then still
  wrong even once the numbers looked right on paper** — four distinct, stacked bugs, each masking
  the next until it was fixed. All four had to land together before a real re-export finally
  matched Figma:

  1. **Blanket `paragraphSpacing`.** `injectTextMetadata` (code.js) read Figma's `paragraphSpacing`
     ONCE per text node — when it's `figma.mixed` across the node (real designed text commonly
     uses a different value per paragraph, e.g. a small heading→body gap vs. a larger gap before
     the next dish), it sampled only the FIRST paragraph's value, and `applyParagraphJustification`
     (ui.html) blanket-applied that one value to every paragraph in the merged frame. The exact
     same class of bug was already found and fixed on the Affinity/IDML sibling path
     (`extractTextDataWA`'s per-segment capture) but never ported here. Fixed by requesting
     `"paragraphSpacing"` from `getStyledTextSegments` per segment (`seg.ps`) and adding
     `resolveParagraphSpacingList()` (ui.html), which maps each paragraph to the segment its first
     character falls in and applies that segment's own value.

  2. **Blank lines had no height of their own.** A dish-to-dish gap (a paragraph break *plus* a
     blank line, `newlinesCount > 1`) only ever computed an explicit leading for the text *after*
     the blank line — the blank `\r` character(s) themselves inherited whatever leading was
     already active (the outgoing body text's, typically smaller), understating the total gap.
     Setting the blank `\r`'s *own* leading was tried previously and disproven (see the 2026-08
     comment in `processGroup`: confirmed zero visual effect even with a correctly-written value).
     Fixed by setting the leading instead on the character *immediately before* the break — the
     outgoing text's own last real character — to `(newlinesCount - 1) * estLineHeight`, via the
     same deferred `_gapLeadingFixes` mechanism. Live-verified: user confirmed dish-to-dish gaps
     matched after this landed.

  3. **`estLineHeight` was a blind 125%-of-font-size guess, not Figma's real line-height**, and
     this corrupted two things at once for a heading→body transition (`isRunBoundary &&
     newlinesCount === 1`): the leading value itself, AND — less obviously — the `newlinesCount`
     rounding (`topDiff / estLineHeight`) that decides whether a gap is a plain line break or has
     a blank line in it. A real export's baked segments showed this document's actual line-height
     was **160%**, not 125% (`lh: 10.08` for a `6.3`pt run vs. the ~7.875pt the guess produced).
     Worse, dividing the real measured `topDiff` (13.176) by the wrong 7.875 rounds to
     `newlinesCount = 2` (a *false* blank line), while the correct 10.08 rounds to `1` — so the
     wrong guess was silently routing real single-line-break transitions into the wrong formula
     branch entirely. Fixed in two steps: first, skip overwriting Pass 4's own (already-correct)
     per-segment leading value when `isRunBoundary && newlinesCount === 1` (Pass 4's Step D & E
     loop already reads the real `lh` from `tMeta.segments`, but `_gapLeadingFixes` was deliberately
     deferred to apply *last*, so it clobbered a value that was already right). That alone didn't
     fix the reported case, because of the `newlinesCount` rounding bug above — so second, before
     falling back to the 125% guess, content-search `tMeta.chars` for the incoming fragment's own
     text (the same technique `resolveSegmentStarts` already uses) to find its real segment and use
     *that* segment's real `lh` for both the rounding and the leading value.

  4. **The actual final root cause, found only via live instrumentation**: even with every number
     above now computed correctly, the gap still didn't change on re-export. `logMsg` — stubbed to
     a no-op for performance — was temporarily pointed at a real `debug_log.txt`, confirming the
     merge-time math was now exactly right (`gapTargetLeading=10.080`, the override correctly
     skipped). The bug was one layer deeper: Pass 4's own per-segment loop (Step D & E) writes
     `cObj.characterAttributes.leading = segLh * GLOBAL_FIGMA_SCALE` but never disables
     `characterAttributes.autoLeading` first — so on any character that still had auto-leading on
     (inherited from Illustrator's SVG import), the explicit write was **silently discarded, no
     exception thrown**, and Illustrator kept auto-computing ~120% of font size instead. A live
     write-then-read-back probe confirmed it exactly: wrote `10.08`, read back `7.56` one line
     later. The *other* leading-writer in the same file (`_gapLeadingFixes`'s consumer) already set
     `autoLeading = false` first and worked correctly the whole time — this was an isolated miss in
     Pass 4's own loop. Fixed by adding `cObj.characterAttributes.autoLeading = false;` immediately
     before the `.leading` write. **Live-verified as the real fix** — re-export finally matched
     Figma exactly.

## [Unreleased] - Affinity / IDML native export

### Fixed (2026-09-10)
- **Auto-width point-text nodes lost their hard line breaks in the Illustrator export.** A Figma
  text node set to "Auto width" (`textAutoResize === "WIDTH_AND_HEIGHT"`) that also contains a
  hard Enter-key break — e.g. a two-line date block, or a "POPULAR / DIAGNOSTIC" logo lockup —
  came into Illustrator as a single overflowing line. Root cause: code.js classifies auto-width
  text as Point Text (`meta.pt = 1`); Figma exports a multi-line auto-width node as ONE `<text>`
  element with the lines as `<tspan>`s; Illustrator's SVG importer flattens that onto a single
  baseline into one `PointText`; the merge JSX only reconstructs breaks by inserting `\r` *between
  separate fragments* by vertical gap, which never fires for a lone flattened fragment; and the
  Point Text branch of `processGroup` — unlike the Area Text branch (`rebuildAsAreaText`) — never
  rebuilds content from `meta.chars`, which does carry the `\n`. Not script-specific: surfaced on
  a real Bangla deck (Anek Bangla, a variable font) but the same deck's Latin "POPULAR /
  DIAGNOSTIC" node lost its break identically. Area-text bodies were always fine.

  Fixed by adding, in the Point Text branch, a guarded restore: when `meta.chars` has more `\n`
  than the merged frame has line breaks *and* the two strings are the same characters once all
  whitespace is stripped from both (Illustrator sometimes substitutes a space for the dropped
  newline, so the strip is aggressive), rewrite `targetTf.contents` from `meta.chars` — saving and
  restoring per-character fill colours around the rewrite, and reapplying the font for the
  single-segment case (multi-segment is refit by Pass 4, whose `resolveSegmentStarts` content
  search now aligns exactly since the merged text equals `meta.chars`). A genuinely partial or
  mismatched merge fails the strip-and-compare and is left exactly as it was. The Figma break-
  normalization (`CRLF`/`LF`/`U+2028`/`U+2029` → `\r`; a lone `CR` → space) was pulled out of
  `rebuildAsAreaText` into a shared `figmaBreaksToCR()` helper so both paths stay in lockstep.
  **Verified (2026-09-10)** on the real Bangla deck that surfaced it — the auto-width date blocks
  and the "POPULAR / DIAGNOSTIC" lockup came out with their line breaks intact.

### Fixed (2026-09-03)
- **A rounded/pill clip mask (`clipsContent` + `cornerRadius` on a FRAME/GROUP/COMPONENT/INSTANCE
  container) always clipped its children to the container's plain bounding box, never the real
  rounded/stadium shape.** Confirmed on a real export: an "EU flag" badge component (an INSTANCE
  with `clipsContent: true` and `cornerRadius` ~144pt on an 11pt-tall shape -- i.e. a full stadium/
  pill) has a plain sharp-cornered rectangle as its actual blue background vector; the pill shape
  only ever existed because that rectangle gets clipped to the instance's rounded boundary. Since
  `walkElementToItemBody`'s clip logic (`idmlIntersectClipRect`/`idmlClipPolygonToRect`) only ever
  worked with a `{x,y,w,h}` box, `cornerRadius` was silently dropped and the badge exported as a
  plain rectangle.

  Fixed by threading a `cornerRadius` value through the existing clip-rect plumbing (`clipRect.r`)
  and generalizing the closed-path clipper: `idmlClipPolygonToRect` now dispatches to a new
  `idmlClipPolygonToConvexPoly` Sutherland-Hodgman clip against a flattened rounded-rect polygon
  (`idmlRoundedRectClipPoints`, 10 straight segments per corner) whenever `clipRect.r > 0`, instead
  of the fixed 4-edge axis-aligned version. The unrounded case (`clipRect.r` unset) is untouched --
  same 4-edge fast path, verified byte-identical output on a plain-rect regression test. Scope: only
  the CLOSED-vector-path clip path (`el.type === 'vectorpath'`, the common case for a shape/badge
  background) was generalized; `rect`/`ellipse`/`text`/`image` clip decisions remain bbox-only
  (unchanged, and still correct as a conservative existence cull -- a rounded clip's true area is
  always a subset of its bbox). Nested rounded-inside-rounded clips aren't composed exactly
  (`idmlIntersectClipRect` takes "the innermost radius wins" rather than truly intersecting two
  differently-rounded shapes) -- a deliberate simplification for an edge case rare enough not to be
  worth the added complexity.

  Verified via a standalone unit test reproducing the real badge's exact dimensions: the clipped
  result has 44 points tracing a genuine stadium shape with all 4 original sharp corners gone, and a
  plain (unrounded) clip on the same code path produces byte-identical output to before the change.
  **Live-verified (2026-09-03) on a real re-export**: the badge's blue background changed from a
  4-point `ShapeNode` (`isPlainRectangle=true`) to a 70-point `PolyCurveNode` tracing a real stadium
  boundary; `render_selection` confirms a genuine rounded pill, not a rectangle.

### Investigated, not fixed (2026-09-03) -- mountain illustration painting over foreground badges
Reported alongside the capsule bug as "z-index messed up" -- a large duotone mountain/village
illustration (`ILLUSTRATION_MOUNTAIN`, one Figma `VECTOR` with **844 subpaths**, ~560KB of path
data, clearly an image-traced/vectorized source) visibly paints solid fill across small areas where
Figma's own render leaves the same spot transparent, so two foreground badges get partially
obscured. Deep investigation, several hypotheses tested and ruled out one at a time:
- **Not document z-order.** Confirmed via Figma's own docs (last child = frontmost) that the
  mountain's container is legitimately supposed to render above the badges' container in both Figma
  and the export -- unchanged either way.
- **Not a position/scale/clip bug.** The mountain instance's own content doesn't overflow its frame
  (measured, no bleed), and its position in the export matches Figma's real absolute coordinates
  exactly for the specific overlapping shape.
- **Not our export code.** Pulled the actual generated `.idml` XML from a real export and compared
  byte-for-byte against Figma's real source: the offending shape (`self="uvec146"`) has exactly 844
  separate `<GeometryPathType>` contours, exactly 10,650 total points, first contour exactly 2410
  points -- all three numbers match Figma's real source exactly, in the same order. `code.js`'s
  splitting/parsing and `ui.html`'s XML writer are provably correct for this shape.
- **Not a real point-count/geometry corruption on Affinity's side either, despite first looking like
  one.** Live-loading that exact `.idml` (and a minimal synthetic 10-point polygon control) into
  Affinity shows every closed straight-edged contour importing with roughly 3x its real point count
  -- but every extra point is an exact coincident duplicate of a real vertex (verified by dumping
  full coordinates and comparing bounding boxes), so it cannot affect fill/geometry. Recorded as an
  Affinity SDK hint so this doesn't get re-chased as the cause in a future session.

**Root cause still open.** What's left unexplained: the actual NONZERO fill/winding behavior of this
one 844-contour compound specifically, at a scale none of this project's earlier live-verified
compound tests (donut, "B" double-counter, bullseye -- all a handful of contours) exercised. Next
steps if resumed: a per-contour winding audit (compare each contour's `isClockwise` against its
source SVG point order) and/or bisecting with synthetic probes at intermediate contour counts
(50/200/500) with actual visual renders at each step, to find where it starts breaking. Decided to
stop here for now rather than keep spending further session time chasing it blind.

The plugin now bundles a second, independent export path alongside the existing SVG+JSX/Illustrator
one: a native `.idml` (Figma-Export.idml) built directly in `ui.html` and opened straight in Affinity
(File → Open) — genuinely editable text, real named colour swatches, real character styles, and
linked (not embedded) images, with no Illustrator step in between. Ported from a sibling project's
scene-walker and progressively hardened against several real 54-page client-deck exports this
session. Bundled `AFFINITY_README.txt` ships in every export ZIP alongside it. Scope is deliberately
fixed at the `.idml` file itself — a fully editable, multi-page Layout document with real named
swatches and character styles intact; the plugin's job ends there (see `### Removed` below for why a
floating-artboards companion script was tried and then dropped).

### Fixed — Compound shapes now export as real vectors (Affinity path); Outline Text & Outline Strokes re-enabled for Affinity

The Affinity/IDML path rasterized every closed multi-subpath vector to a 4× PNG — which is what
outlined text glyphs, `outlineStroke()` results (filled bands), and boolean-operation results all
are. The long-standing verdict "Affinity's IDML importer can't represent a shape with a real hole"
was **wrong**, and the new Affinity MCP connection proved it live (Affinity 3.2.3):

- The earlier test (2026-08-28) put **multiple `<PathPointArray>` under ONE `<GeometryPathType>`** —
  structurally invalid IDML, which Affinity concatenates into one self-intersecting path (hence the
  "connecting line between subpaths" and distorted counters). That invalid form was never valid IDML.
- The **correct** compound representation — **multiple `<GeometryPathType>` contours under one
  `<PathGeometry>`, hole contours wound opposite** — renders perfectly. Verified live with a
  hand-built probe IDML loaded and rendered through Affinity's own MCP connector: a donut with the
  hole reversed → clean hole; same winding → solid blob (confirming Affinity fills with the
  **nonzero** winding rule); "B"-style double counter → both holes punched; 3-level nesting
  (ring + island) → correct bullseye; two OPEN contours in one item → connected by a fill wedge
  (so open subpaths must stay separate items, which is what the branching-lines emission already does).

Implementation:

- **`code.js`** — compound emission in `walkFrameElement`'s multi-subpath branch (new
  `vectorGeometry.compound` shape), plus `waNormalizeCompoundWinding()` (+ `waSignedAreaOfPoints`,
  `waPointInsideContour`, `waReverseContour`) for EVEN-ODD sources only. **Winding policy (revised
  the same day after a real font exposed the first attempt's flaw): NONZERO sources — every real
  flattened-text export tested — keep their contour directions VERBATIM**, because Figma renders
  them correctly with their own stated nonzero rule and Affinity fills with nonzero (live-verified),
  so what Figma shows is what Affinity must produce. The first implementation depth-normalized
  everything, and a real geometric font (glyphs built from OVERLAPPING primitives — an "H" is
  stem + stem + crossbar, all wound the same direction so nonzero fills their union) rendered with
  thin slivers: the normalizer saw the crossbar's anchor INSIDE a stem, assumed "hole", flipped it,
  and the crossbar subtracted instead of added. Confirmed by inspecting the live imported compound
  via the Affinity MCP (46 contours; H's crossbar a 12.5×2.5pt contour between the two stems) and
  reproduced with a hand-built probe IDML: flipped-crossbar H → slivers; verbatim H → solid.
  Containment alone cannot distinguish a nested counter from an overlapping sibling — only the
  source's own winding rule can. EVEN-ODD sources (direction-blind) still need the depth-parity
  conversion, since nonzero is direction-sensitive.
- **`ui.html`** — `renderShape` emits one `<GeometryPathType>` per contour for compound items
  (single-contour output byte-identical to before); `buildVectorPathItem`/`walkElementsToItems`
  route `compound` geometry (union-bbox cull only under clip rects — per-contour polygon clipping
  would change hole topology); arrowheads skipped on compounds (no single start/end pair).
- **Outline Text and Outline Strokes re-enabled on the Affinity tab.** Both checkboxes had been
  hidden (and the config forced false) because the old emission turned outlined bands into solid
  blobs — the same root cause, now fixed rather than gated around. Outline Text uses
  `figma.flatten()` on a disposable clone (restored in `outlineNodeTreeForAffinity`, which now takes
  both options). The Affinity-tab "Good to know" note no longer claims compound paths rasterize.
- The "Deliberately NOT using strokeGeometry for LINE nodes" rationale was updated: a baked band
  *could* now be emitted, but the synthesized centerline is still better — real editable stroke
  weight and arrowhead caps instead of a plain filled shape.

Verification: 7 standalone unit tests on the winding normalizer (donut both windings, "B",
bullseye, disjoint contours, degenerate zero-area contour, handle-swapping on reversal) — all pass;
`renderShape`'s compound output diffed structurally identical to the live-verified probe; the
plugin's own writer bytes → `.idml` → Affinity → rendered a clean donut hole end-to-end; and the
sliver bug itself reproduced and fixed live (flipped-crossbar H → slivers, verbatim H → solid).

### Fixed — Outlined Text swatch binding (Illustrator), 4 stacked root causes + a white-box regression

Working with **Outline Text** on, the flattened glyph paths imported in Illustrator with the correct
color but as **plain raw values**, not bound to their named Figma swatches (editing a swatch did
nothing to them). Diagosed live via a new Illustrator MCP introspecting the real document. Four
independent root causes, all required together — full writeup in
[outlined_text_swatch_fix.md](docs/outlined_text_swatch_fix.md):

1. **The `__SWATCH_` tag never reached the text glyph in the SVG.** `applyAllTags` was keyed on the
   ORIGINAL node's name (`"Website"`), but the SVG is exported from the clone where `prepareNamesSync`
   renamed text to `TID_<id>__<base>` — so `id="Website"` never matched
   `id="TID_982_4655__Website"`. `svgIdForNode` now maps a styled node to the SVG id it actually
   exports with.
2. **Illustrator mangles `__SWATCH_` into spaces** in some item names
   (`f0 TID 982 4655  Website  SWATCH White`). `extractName` now normalizes 1:1 space→underscore
   before parsing, so both encodings resolve (strict 1:1 — collapsing runs to a single `_` would
   destroy the `__` boundary).
3. **`CompoundPathItem.fillColor` reads `null` on fresh import** even though the glyph renders filled
   (the fill lives on the compound's sub-paths). This silently dropped the glyph from the swatch
   pass entirely. Pass 1 now reads a sub-path fill as a fallback; Pass 3 applies the swatch to every
   sub-path (the wrapper's `fillColor` is property-only and doesn't drive rendering); Pass 2 resolves
   colourless `STYLE:` entries from an existing swatch of the same name.
4. **A nameless glyph inherited a frame-level tag** — the multi-colour title climbed to the frame's
   `SWATCH White` tag and rendered white. `buildTagSearchName`'s ancestor walk now stops at
   content/frame boundaries (`/TID|SYMBOL|FRAME|Clip/`, matching the stable substrings because
   Illustrator mangles the separators).

**Fixed — white box behind the AEES star logo** (a regression surfaced while fixing the above). Figma
emits the clip-rect fill (`<clipPath><rect fill="white">`), which Illustrator honours as a rendered
fill on the clip path. Stripped at the source with `stripClipPathFills()` — any shape fill inside a
`<clipPath>` block is rewritten to `fill="none"`. JSX-side clip-mask detection was tried and removed
as unreliable across installs.

The unnamed-vector-color diagnostic in the closing "Done!" alert was trimmed (the verbose
outlined-text bind-check block added while diagnosing this was removed once the fix landed).

Known/accepted (not a bug): two styles/variables matching the same hex (e.g. `#F0C71C` as both
`Color 5` and `Lemon Yellow`) de-dupe to whichever is encountered first.

### Prototyped then reverted — live editable Illustrator effects, Illustrator path keeps rasterizing

While fixing the outlined-text swatches, live **editable** Figma effects via Illustrator's
`PageItem.applyEffect()` were prototyped for the Illustrator export path. The code was fully built
out and exercised live against the deck (Drop Shadow, Inner Shadow→Inner Glow, Gaussian Blur, and a
Noise attempt), and a live test calibrated the `csrc` colour flag, the apply-effect order, and the
Drop Shadow **spread**. **The whole feature was then reverted** — the Illustrator path rasterizes
every effect again — because Illustrator's effect engine cannot match Figma exactly on several axes:

- **Spread**: Illustrator's Drop Shadow has no Spread field (confirmed live — the dialog shows none
  and emitting the param is silently ignored), so spread glows can't be reproduced.
- **Inner shadow offset**: Illustrator has no true inner shadow — only a *centred* Inner Glow, which
  ignores X/Y offset.
- **Multi-shadow blending**: Illustrator stacks separate coloured drop shadows; two shadows with very
  different blur radii don't blend into Figma's smooth glow (the pink-circle case produced a hard
  ring instead of a soft fade).
- **Blur/offset mapping**: the same number renders differently in Illustrator's drop shadow than in
  Figma (a measured ~2× blur-width difference), so even single shadows didn't match.

Only comparing `hasComplexEffect`-drive rasterization (bake to Figma's own PNG render) is
deterministic and matches the source exactly — the same "bake the impossible" policy the
Affinity/IDML path already uses. If editable Illustrator effects are revisited later, this is a
separate effort with the full map of what Illustrator can and cannot express.

## [3.1.0] - Rebrand to Figma to Illustrator / Affinity

### Changed
- **Plugin renamed** from "Figma to Illustrator" to **"Figma to Illustrator / Affinity"** — reflected
  in `manifest.json`'s `"name"`, the panel title/window title, `README.md`, and
  `COMMUNITY_LAUNCH.md`. `manifest.json`'s `"id"` was deliberately left unchanged so existing local
  installs and the Community listing identity aren't affected by the rename.
- **New brand icon** applied to the in-panel logo in `ui.html`.
- **Removed the "Beta" tag** from the Affinity tab now that the export path has been verified against
  multiple real client decks this session.
- **`AFFINITY_README.txt` trimmed** from ~2900 to ~1000 characters — cut down to what's actually
  needed to open the file (keep it next to `Links/`), what you get, and the handful of real caveats;
  removed the surrounding narrative padding.

### Fixed
- **Outline Text export could apply an unnamed/custom color instead of the real Figma swatch.**
  Outlined glyphs are plain vector fills with no `TextFrame`, so the swatch name has to be read off an
  ancestor `<g>`'s id (`buildTagSearchName`'s ancestor walk) rather than the item's own name. That walk
  was capped at 5 levels — sized for ordinary shape nesting — while outlined text nests deeper
  (per-line, then per-glyph groups), so the walk gave up before reaching the tagged ancestor and fell
  back to an unnamed hex/CMYK swatch. Widened the walk to 15 levels. Best-effort: unverified without a
  live Illustrator round-trip, so `applyNamedStylesToAll` now also returns an unnamed-vector-color
  count and up to 8 samples, surfaced in the JSX's closing "Done!" summary alert — if this still shows
  up unexpectedly with Outline Text on, the sample list identifies exactly which layer is losing its
  tag.

### Known limitations
- **The plugin's search/listing icon in Figma (Plugins & widgets panel) cannot be customized for a
  local/dev plugin.** Figma's manifest schema has no `"icon"` field for regular plugins — adding one
  throws `Manifest has unexpected extra property: icon`. The square icon shown there is an
  auto-generated placeholder Figma derives from the plugin's `id`, which is unaffected by anything in
  `code.js`/`ui.html` (including the new brand icon above, which only changes the icon *inside* the
  plugin's own UI panel). A custom listing icon only becomes possible when publishing to the Figma
  Community, via a separate icon upload in the publish flow — not via `manifest.json`. Don't
  re-attempt a manifest-based fix without re-reading this note.

### Fixed
- **Every Figma LINE node exported as a PNG instead of a real line**: a frame of six plain rules came
  into Affinity as six linked `frame0_wimg*.png` images with no editable geometry at all. Root cause:
  a Figma `LineNode` does **not** expose `vectorPaths` — that property lives on `VectorNode`, while
  `LINE` only gets `GeometryMixin` (`fills` / `strokes` / `strokeCap` / `fillGeometry` /
  `strokeGeometry`). `walkFrameElement` gathered its subpath fragments exclusively from
  `node.vectorPaths`, so for a LINE that loop found nothing, `allFragments` stayed empty, and the node
  fell straight through to the 4× raster fallback. Confirmed, not inferred: three separate real
  exports (`Test_Export/20`, `21`, `22`) each bundled an `Affinity_Debug_RasterFallbacks.txt` reading
  `vectorPaths.length=n/a, real subpath fragments=0` for every LINE — `n/a` is printed precisely when
  `Array.isArray(node.vectorPaths)` is false.

  Fixed by synthesizing the path a LINE's geometry already fully determines without `vectorPaths`:
  Figma keeps `LineNode.height` at 0 and the segment always runs along the local x-axis from `(0,0)`
  to `(width,0)`, with any angle carried in `absoluteTransform` rather than in local coordinates — so
  `M 0 0 L <width> 0` is exact, and the existing parse/transform pipeline then treats it identically
  to a single-subpath VECTOR (including `strokeCap` → arrowheads, which already reads `node.strokeCap`
  for the non-VECTOR case). Deliberately **not** using `strokeGeometry` as the fallback: that is the
  *outlined* stroke, i.e. a closed filled band — exactly the compound-shape-with-a-hole that IDML
  cannot represent, and the same limitation that made Outline Strokes corrupt artwork (below). The
  synthesized centerline keeps a real open path with a real stroke weight instead.

  Verified end-to-end against a live Affinity: a rebuilt package containing six horizontal lines plus
  one 45°-rotated line imports as seven native `PolyCurveNode`s (Affinity's own editable curve type,
  named "Line"), zero `ImageNode`s apart from the intentional `dpi-pin.png`, and renders identically
  to the Figma source. The rotated line is correctly clipped at the frame edge by the existing
  polyline clipper rather than being culled.

  Side effect worth noting: this also fixed a **document-wide text-size inflation** in the same file.
  Those six line PNGs were linked images in very thin placement frames, which is the known trigger for
  Affinity's IDML importer inflating `Document.dpi`; the broken export imported at `dpi = 300`, the
  fixed one at exactly `72`.
- **A perfectly axis-aligned open path could be culled as "fully outside" a clipping frame**: a
  horizontal line has zero extent on one axis, and `idmlRectFullyOutside`'s edge tests are `<=` / `>=`,
  so a rule sitting flush on a clipping frame's top edge satisfied `bbox.y + 0 <= clip.y` and vanished.
  Latent before now (LINE nodes never reached this code path because they always rasterized);
  `idmlVectorPathBBox` now nudges a degenerate axis open by 0.001pt. This affects only the cull — real
  clipping is still done afterwards by `idmlClipOpenPolylineToRect` on the actual points, which already
  handles the `dy === 0` segment correctly.
- **Leading (line-height) silently ignored on every text run, document-wide**: IDML's `Leading` is a
  union-typed property (a number OR the `Auto` enum) and must be serialized as a `<Properties>` child
  element (`<Leading type="unit">50.4</Leading>`), not a plain `Leading="50.4"` attribute — Affinity's
  importer discarded the attribute form with no error, falling back to its own ~120% default instead
  of Figma's real value on 100% of text runs. Most visible on tall centered blocks (e.g. a page-long
  "Brand Manifesto" quote) where the ~14% per-line error accumulates, but affected every export.
- **RGB/CMYK selector had no effect on the imported document**: Affinity reads the imported document's
  colour format from `<TransparencyPreference BlendingSpace="RGB"|"CMYK">` in `Preferences.xml`, not
  from the `Space=` on individual `<Color>` swatches (which were already correct) and not from any
  colour-profile declaration (confirmed to have zero effect). `Preferences.xml` never carried the one
  element Affinity actually reads.
- **Blank-line height wrong**: a blank paragraph's font/size/leading is now resolved from the character
  style at that position (via the preceding character) instead of a box-wide "largest font in this
  text frame" guess, which first under-sized blank lines (a stale hardcoded `Arial 12pt` fallback) and
  then, after fixing that, over-sized them whenever a large heading sits above smaller body copy —
  e.g. numbered item cards where "01" at 36pt sits above 30pt body text.
- **Bare CR (`U+000D`) from pasted copy misread as a paragraph break**: Figma renders a lone CR as
  ordinary whitespace, never a line break (confirmed against Figma's own generated code for the
  affected node). The paragraph splitter previously treated CR the same as LF, so stray CRs in pasted
  client copy turned an 8-row text block into 10, inventing extra blank lines that visibly spread the
  bottom of the block apart from its top. CR no longer splits a paragraph; a surviving CR is
  normalised to a real space at run-assembly time.
- **Rounded corners, stroke-only shapes, and vector clip masks**: Figma auto-layout number
  badges/pills (almost always `FRAME` containers with a fill + `cornerRadius`, not `RECTANGLE` shapes)
  now render with real rounded corners via a kappa-constant bezier construction; stroke-only shapes
  (no fill) are no longer silently dropped; `clipContent` groups now really clip their children
  (`idmlClipPolygonToRect`/`idmlClipOpenPolylineToRect`) instead of showing unclipped content.
- **Image cropping**: cropped image placements now resize 1:1 against the full uncropped source (kept
  the pre-existing DPI-pin fix) and shift the linked `<Image>`'s own transform to reveal only the
  visible region, matching how a real InDesign graphics frame crops.
- **Justify mode**: Figma has exactly one "Justified" mode and never stretches a paragraph's last
  line; mapped to IDML's `LeftJustified` (justify, ragged last line) instead of `FullyJustified`
  (justify every line including the last), which had been visibly over-stretching lines Figma never
  stretched.
- **Line arrowheads**: `LeftLineEnd`/`RightLineEnd` need the arrowhead's full PascalCase enum-member
  name (`TriangleArrowHead`, `SimpleArrowHead`, `CircleSolidArrowHead`, …) — every previously-tried
  shortened guess (`Triangle`, `Simple`, `Barbed`, …) is silently ignored by Affinity's importer with
  no error, the same failure mode as the unrelated `Leading`-attribute bug above. Confirmed via an
  11-candidate probe package, each rendering as a distinct, correct shape. Figma's `strokeCap` per
  endpoint (`ARROW_LINES`/`ARROW_EQUILATERAL`/`TRIANGLE_FILLED`/`DIAMOND_FILLED`/`CIRCLE_FILLED`) is
  now read per-vertex for `VECTOR` nodes (a `LINE` node can only report one uniform cap for both
  ends — Figma's own UI silently upgrades a Line to a Vector the moment its two ends differ) and
  mapped to the closest available IDML arrowhead; `DIAMOND_FILLED` and `TRIANGLE_FILLED` have no
  exact IDML equivalent and use the closest solid shape instead.
- **`ARROW_LINES` mapped to the wrong arrowhead shape, not just the wrong scale**: originally mapped to
  `SimpleArrowHead` (Adobe spec: a narrow 45° V) at a corrective 300% scale — visually confirmed wrong
  against a real Figma arrow (user report: "it's simply not the right one, it's not a matter of
  distortion"). A scale sweep proved scaleX/scaleY stay in a constant ratio at every tested value
  (100%–400%, including unscaled), ruling out distortion — `Simple` is inherently the narrow 45°
  shape, full stop. Figma's real arrow measures ~86.3°, matching Adobe's spec'd `SimpleWideArrowHead`
  (90°) instead; remapped `ARROW_LINES` → `SimpleWideArrowHead`, user-confirmed correct shape. Scale
  re-measured for this specific style via a real Affinity PNG export: `LeftArrowHeadScale`/
  `RightArrowHeadScale="275"` (not 300) lands at ~30.2pt against Figma's real ~30pt. Also confirmed
  `SimpleTallArrowHead` (the closest-looking native Affinity style) is NOT a valid IDML import value —
  it silently produces no arrowhead at all.
- **Rotated text frames exported upright, ignoring Figma's real rotation**: `el.rotation`
  (`walkFrameElement`, `code.js`) was computed for every element but never once read anywhere in the
  IDML path — every `<TextFrame>` emitted an identity `ItemTransform="1 0 0 1 x y"` regardless of its
  real angle, so a rotated label (e.g. axis labels running along an isometric diagram's edges) always
  exported horizontal. Fixed by computing a real rotation matrix (`a b c d tx ty`) for `ItemTransform`
  and rotating the existing width/height safety-margin offsets (previously computed assuming
  page-aligned axes) through the same angle before adding them to the frame's real absolute origin.
  Matrix convention confirmed via a live Affinity round-trip: a rotated text frame placed with this
  formula rendered pixel-identical to a reference shape whose rotation was baked into its own points
  via the already-proven native-vector-geometry transform.
- **Linked images ignored the "Image DPI" setting, always emitted at 72 DPI-equivalent**: the Affinity
  path previously force-resized every image to exactly 1 pixel per point regardless of the chosen DPI,
  to sidestep Affinity's Document.dpi import quirk (see below) — silently destroying resolution on
  every export. Images now resize to the real requested DPI, upscaling a lower-res source the same
  way the Illustrator/JSX path's `exportAsync` already does, so both paths behave the same way. A
  pre-flight DPI check (the same math as the existing "Scan Image DPI" button) now also runs
  automatically on every export, for both targets, and the completion toast reports how many placed
  images were below the target DPI and got upscaled — visibility that previously only existed if you
  ran the scan yourself first.
- **CORRECTION**: an earlier fix in this same Unreleased section required running a bundled
  `Affinity_Reset_DPI.js` script as a mandatory first step after every Affinity export, based on a
  synthetic minimal test showing Affinity's Document.dpi inflation (72 → 300+ on import, a real,
  separately-confirmed importer behavior) visibly resizing text. Direct live introspection of a real,
  full 16-page export (`doc.dpi`, `TextFrameInterface.storyToDomainTransform`/`textRenderScale` read
  back via the Affinity scripting API) showed the inflation is cosmetic on real documents: Affinity's
  own `textRenderScale` is exactly the reciprocal of the inflation (`0.24` = `72/300`) and cancels it
  out automatically, so text renders at its correct size with no extra step.
- **FURTHER CORRECTION**: the entry above still shipped `Affinity_Reset_DPI.js` as a "harmless
  fallback" out of caution. With the underlying inflation confirmed cosmetic on every real case seen,
  it has no real job left to do — removed entirely (script text and ZIP bundling both deleted) rather
  than ship a confusing "what is this for" file in every export.
- **Named Character Styles were inert — visible in Affinity's Character Styles panel, but applying
  one to text did nothing**: styles were written as bare `<CharacterStyle Self="..." Name="..." />`
  shells with zero baked formatting, on the assumption (ported from a different, unrelated regression
  involving the ROOT `NormalParagraphStyle`) that baking properties onto any style was unsafe. Every
  run already carries its own full local formatting directly on `CharacterStyleRange`, which is why
  text still looked correct on import — but the named style itself had nothing behind it. Confirmed
  live with a two-run probe: a run with ONLY the style applied rendered the style's own values
  exactly; a second run with local overrides on top still rendered the local values, proving local
  overrides win exactly as real IDML semantics dictate — so baking `FontStyle`/`PointSize`/
  `Tracking`/`AppliedFont`/`Leading` onto the style definition is safe and doesn't change how any
  existing export renders, it only makes the named style itself usable. `FillColor` is deliberately
  not baked (not part of this style's dedupe signature, so the same style can back runs of different
  colors).
- **A vector layer with branching topology (line segments sharing an endpoint, grouped as one Figma
  vector layer) always rasterized to a PNG**, even though every individual segment was a plain line
  `parseSimpleSvgPath` already understood fine. First fix gated this on `vectorPaths.length > 1` —
  **CORRECTED** after a real diagnostic capture (see the new debug file, Added below) showed Figma
  can report `vectorPaths.length === 1` with THREE disconnected "M" moves INSIDE that one data
  string (the real reported case: `M 308.5 0 L 308.5 115.5 L 142 282 M 142 282 L 142 150.5 M 142 282
  L 0 282 L 0 150.5`) — array length was never the right signal. Now every `vectorPaths[i].data` is
  split on internal M/m boundaries first (`splitSvgPathIntoSubpaths`), so real subpath count no
  longer depends on array length at all. Tried folding subpaths into one compound IDML path first;
  confirmed live that Affinity does NOT keep multiple `<PathPointArray>` blocks independent — it
  draws a real, visibly wrong connecting line between them. Fixed by emitting one separate real
  vector-path item per subpath instead — reproduced the reported shape exactly in a live render,
  matching the original Figma layer pixel-for-pixel. Guarded to only apply when there's no real fill
  and every fragment is open — a FILLED compound shape with a closed inner+outer boundary (e.g. an
  outlined stroke's own hollow band, or a letter with a counter like "o"/"a") would render as a solid
  blob if split the same way, so that case correctly still rasterizes instead.
- **Outline Strokes (Affinity), new this cycle: outlined result landed in the wrong position.**
  Copied the Illustrator path's own `detachAndOutline` positioning step verbatim (`outlined.x =
  n's old x`), which turned out to be wrong for this case: `outlineStroke()` turns a thin stroke into
  a FILLED band that extends beyond the original path's own bounding box (by roughly the stroke
  weight) — forcing the OLD bounding-box position onto the NEW, larger shape shifts it by that same
  amount. Fixed by leaving whatever position `outlineStroke()` naturally returns untouched (it
  already keeps the visual result in place, which is the whole point of the operation).
- **Outline Strokes (Affinity) was outlining the CropMarks/TrimBox print-registration layers on
  every single frame**, producing an unwanted, effectively-blank rasterized PNG per frame (plus,
  since the outlining pass recurses into children, one per CropMarks tick-mark sub-vector too — the
  real cause of "many redundant layers"). Root cause: these layers are supposed to be skipped
  entirely (`isGuideOrMarkerNodeWA`, matched by exact name) by the normal walk, but outlining renames
  the result (`"TrimBox" → "TrimBox_stroke"`), which broke that name match — confirmed directly via
  the new diagnostic file showing `"TrimBox_stroke"` in the raster-fallback list, then confirmed via
  Figma's own node data that `TrimBox`/`CropMarks` exist identically on every page. Fixed by skipping
  guide/marker nodes at the very start of the outlining pass, before touching them at all.

- **Shape stroke alignment (`strokeAlign`) never read, IDML always centered the stroke**: Figma's
  CENTER/INSIDE/OUTSIDE stroke-alignment setting was never captured anywhere in this pipeline, so
  every shape imported with IDML's default centered stroke regardless of what Figma actually used —
  visibly wrong size/position for any shape using Inside or Outside. Now reads `node.strokeAlign` and
  emits IDML's `StrokeAlignment="InsideAlignment"|"OutsideAlignment"` (omitted for the default Center
  case). Confirmed live: built a probe with all three values, read Affinity's own
  `LineStyleDescriptor.strokeAlignment` back via the scripting API (round-tripped exactly), then
  independently verified against a real PNG export's pixel edges — Inside/Outside/Center all land
  precisely on Figma's real geometry, not an approximation.
- **Text stroke ("outline text") completely dropped**: Figma's text-level stroke (a colored border
  around every glyph — a single node-wide setting, not per-run) was never read by `extractTextDataWA`
  and never emitted anywhere in the IDML text-building code, so any text using this Figma feature
  imported with no outline at all. Now captured once per text node and emitted as
  `StrokeColor`/`StrokeWeight` on `CharacterStyleRange`. Confirmed live: a probe run with both fill
  and stroke rendered exactly as expected in Affinity, not silently ignored.

### Added
- Real native vector geometry for single-subpath `VECTOR`/`LINE`/`STAR`/`POLYGON` nodes — full cubic/
  quadratic bezier control-point data parsed from Figma's own SVG path data
  (`parseSimpleSvgPath`/`transformPathPoints`, `code.js`), not an approximated bounding box. A
  branching multi-subpath layer (see Fixed above) now emits one real vector item per subpath; only a
  subpath containing a command the parser can't handle (arcs, etc.) still falls back to a raster PNG.
- Text-case baking (`UPPER`/`LOWER`/`TITLE`), underline/strikethrough runs, per-paragraph
  `SpaceAfter` from Figma's real "Paragraph spacing", and `FirstBaselineOffset` (Figma's Vertical
  Trim, Standard vs. Cap-height) all now round-trip into IDML.
- Overset-prevention margins (structural per-paragraph height floor + a width margin for single-line/
  hug-width/naturally-wrapping text) — mitigates, but cannot fully eliminate, wrap-point differences
  caused by IDML referencing fonts by name only (Affinity resolves e.g. "Inter" to whatever cut it has
  installed, which can measure subtly differently than Figma's own render).
- **Outline Strokes, now for Affinity too**: previously Illustrator-only (the checkbox was visible
  but silently did nothing when exporting to Affinity — since fixed by hiding it for that target,
  then superseded by this). For "just want it as-delivered, no editing needed" cases, checking it
  now converts strokes to static vector geometry on a disposable clone before the Affinity walk
  (`outlineNodeTreeForAffinity`, `code.js`) — never on the user's real node, using the same
  `outlineStroke()` the Illustrator path already relies on.
- **Outline Text — tried for Affinity, then removed.** Implemented via `figma.flatten()` on a
  disposable clone (`outlineStroke()` on a TextNode is confirmed unreliable per real developer
  reports; `flatten()` is documented and reliable). Live-tested whether Affinity's IDML importer
  could represent a shape with a real hole — built a probe (an outer square with an inner square cut
  out, the same shape a letter like "O" needs) and confirmed it does NOT: multiple point-arrays get
  concatenated into one self-intersecting shape instead of kept as independent contours, producing a
  visible diagonal distortion artifact through the shape rather than a clean hole. Any letter with a
  counter ("o", "a", "e", "g", ...) would render wrong, not just fall back to a PNG — removed the
  option entirely rather than ship something that looks broken. A real, not-yet-built improvement
  was identified: splitting text per-character before flattening, so only the individual hole-
  bearing letters rasterize (everything else comes through as real vector) — bigger effort, deferred
  since the current whole-block PNG fallback covers the immediate need.
- **Raster-fallback diagnostic file**: `Affinity_Debug_RasterFallbacks.txt`, bundled only when at
  least one element fell back to a PNG, lists each one's name, `vectorPaths.length`, and every
  subpath's raw path data — so a real "why did this become a PNG" report can be answered directly
  from the export instead of guessing blind.
- **Per-target accent color**: the panel's blue accent (progress bar, focus rings, active tab,
  Export button, step numbers, links) now switches with the selected export target — Illustrator's
  official product orange (`#FF9A00`) for that target, and Affinity's real icon lime (`#A7F175`,
  sampled directly from the app icon's own dominant background pixel, not eyeballed) for that one.
  Text sitting ON the accent background (the active tab, the Export button, step numbers) uses a
  near-black `--accent-text` instead of white — confirmed via real WCAG contrast math that white
  text was never actually legible against either bright accent (orange ~2.9:1, lime ~1.4:1, both
  well under the ~4.5:1 normal-text minimum), where near-black clears >6:1 on both. Text using the
  accent as its OWN color against the regular dark panel background (`.how-to-link`, `.dpi-locate`)
  is unaffected (both cleared >7:1 there, no change needed). Hover states use a `brightness()`
  filter instead of a second hardcoded hex per accent, so they stay correct for whichever color is
  active without needing a third variable.
- **Follow-up sweep, two spots initially missed**: the `<select>` dropdown's own focus-state arrow
  icon was still hardcoded blue -- it's a baked SVG `background-image` data-URI, which can't read
  `var(--accent)` directly (an external SVG image resource doesn't inherit CSS custom properties or
  `currentColor` from its host element, a real CSS limitation, not an oversight). Fixed by
  regenerating that data-URI in JS with the real per-target color baked into its stroke
  (`buildSelectArrowDataUri`), stored in its own `--select-arrow-accent` custom property (a custom
  property CAN hold a whole `url(...)` value). Also added `accent-color: var(--accent)` to the
  checkboxes, which had been rendering with the browser's own default tick color the whole time
  (never actually pinned to the old blue, but visually read as "the same blue" as everything else).

### Fixed — Outline Strokes corrupted Affinity exports (2026-08-28)
**Root cause of the broken-pattern regression, isolated by the user** against two otherwise-identical
exports of the same deck, which is what finally pinned it after several wrong guesses on my side:

| Outline Strokes | band vector paths | blank rasters | real rasters | result |
|---|---|---|---|---|
| **OFF** (`17.zip`) | **117** | 31 | 4 | renders correctly |
| **ON** (`16.zip`) | 91 | 0 | 35 | pattern visibly fragmented |

`outlineStroke()` converts a stroke-only shape into a **filled compound band** — an outer contour
plus an inner one — and Affinity's IDML importer cannot represent a shape with a real hole. That is
the exact limitation already proven when Outline Text was removed (a probe donut imported with a
spurious diagonal artefact instead of a clean hole). So each outlined star degrades, 26 paths are
lost, and the masked-group flattens begin baking content that then double-draws against whatever
vector art survived.

It also buys nothing on this target: IDML carries real strokes natively
(`StrokeColor`/`StrokeWeight`/`StrokeAlignment`, all verified working earlier), so an Affinity export
is already "as delivered" without outlining. Outline Strokes is therefore now **Illustrator-only**,
hidden on the Affinity tab exactly like Outline Text, and — importantly, since it is checked ON by
default — forced `false` for Affinity in the export message regardless of the checkbox's retained
state, so a default export is correct rather than relying on the hidden control. Fully available for
Illustrator, where the SVG round-trip genuinely benefits. This reverses an earlier request to enable
it for Affinity; the evidence above is why.

### Reverted after a real-export bisection (2026-08-28)
A decorative pattern lost 35 of its 126 vector paths on a real deck page, rendering as broken
fragments. Bisecting the same page across successive exports of the same file located the change
precisely — band vector paths went **126** (13:33, known good) → **126** (18:05, still good) →
**91** (18:24) → **91** (18:30), while the image count stayed flat at 35 throughout. Flat images
plus vanished paths means those 35 paths were being pushed down the raster path, coming back as
fully transparent PNGs, and then disappearing entirely. Three changes were reverted to return
geometry, clipping and rasterization decisions to that known-good baseline:
- **Native rotated rectangles/ellipses** — worked in isolation (verified at 0°/+30°/−25°) but changed
  which nodes take the vector path through the rest of the walker.
- **Rotation-aware clip AABB** (`idmlElementAabb`) — a genuine correctness fix for rotated clipping
  frames, but another difference from the baseline while a real content loss was unexplained.
- **Dropping fully-transparent rasters** — proven cosmetic and *not* the cause: the known-good 13:33
  export contains the very same 31 blank PNGs and renders perfectly. Now counted, not dropped.
- **The shadow spread and duplicate-shadow rasterization rules** — the two changes the bisection
  actually landed on. Both diagnoses remain correct (Affinity has no shadow-expansion term; IDML has
  a single shadow slot per kind), but forcing those nodes to rasterize is what deleted the artwork.
  A shadow that maps imperfectly is a far better outcome than a pattern with a third of its paths
  missing.

Everything else from the day stands: Drop/Inner shadows still import as real editable Affinity
effects, blur/noise/texture/glass still rasterize, and all the Custom Width, unit-conversion and
panel work is untouched. The open question gating re-enablement of any of the above is why
`exportAsync` returns a fully transparent PNG for these particular nodes — until that is answered,
routing anything extra down the raster path risks silently deleting content.

### Fixed (follow-up)
- **Rotated shapes could vanish entirely inside a clipping frame — regression from the rotation
  work.** Reported as "the pattern got messed up": a full-width banner disappeared from a real
  export, leaving the outline artwork that sat on top of it stranded on the page background. Root
  cause: making rotated rectangles/ellipses native (rather than rasterizing them) means
  `element.bounds` now holds the shape's own LOCAL size positioned at its rotated origin — correct
  for drawing, since `renderShape` emits the matching rotation matrix beside it, but **not** an
  axis-aligned box. The clip-content tests are axis-aligned and were being handed it directly. For
  the real banner — a 192×1920 rectangle rotated 90° — that reads as `{x:1920, y:888, w:192,
  h:1920}`, i.e. x 1920..2112 on a 1920-wide page: entirely outside it, so `idmlRectFullyOutside`
  culled the shape and it silently disappeared. Previously rotated shapes rasterized and took their
  bounds from `absoluteRenderBounds` (a genuine AABB), which is why this only appeared once they
  went native. Fixed with `idmlElementAabb`, which rotates the four local corners to get the real
  footprint (x 0..1920, y 888..1080 for that banner — exactly where it draws) and is used for clip
  decisions only; placement still uses `bounds` + the rotation matrix, and an unrotated element
  returns its bounds unchanged so nothing else moves. Confirmed by reproducing the drop against the
  real banner's geometry (emitted with `clipsContent:false`, dropped with `true`) and then verifying
  all three cases — rotated+clipped, rotated+unclipped, unrotated+clipped — emit correctly.
  Diagnosis note: the first two hypotheses (the blank-raster skip, then the spread rule) were both
  wrong and were ruled out against the exported files before the real cause was found.
- **Changing the Custom Width unit silently changed the output size.** The number was left untouched,
  so switching inch → cm turned "11 inch" into "11 cm" — a completely different physical width than
  the one on screen a moment earlier, with nothing to signal it. The value now converts so the
  physical width stays put: 11 in ↔ 27.94 cm ↔ 279.4 mm, round-tripping back to exactly 11. The
  points-per-unit table deliberately mirrors `computeTargetWidthPoints` in `code.js` digit for digit
  (including its slightly truncated mm figure) rather than using tidier constants, so the size shown
  in the panel is always the size actually written out. Multiplier can't take part in that conversion
  at all, since it's a ratio rather than a length: switching **to** it now resets to **1.0** (identity
  scale — previously an unrelated width like 11 rode along and became an 11× blow-up), and switching
  **away** from it falls back to the panel's own 11in default expressed in the new unit rather than
  reusing the bare multiplier as a length. The input's `step`/`min` also follow the unit (1 for mm,
  0.1 elsewhere), so the spinner moves in sensible increments. Applies to both export targets.
  Verified live across every transition, including a user-typed value (5 cm → 50 mm → 1.97 in) and a
  full inch→cm→mm→inch round trip. Displayed values are rounded to the unit's useful precision
  (2 dp, 1 dp for mm), so a converted number can differ from the original by well under a tenth of a
  point — a consequence of showing human-readable figures, not a conversion error.
- **Three effect bugs found by testing a real Figma file in Affinity, all fixed.** Diagnosed by
  reading the user's actually-imported document back through Affinity's scripting API rather than
  from the screenshots alone:
  1. **A shadow with a real spread is now rasterized, because Affinity genuinely cannot reproduce
     one.** Two wrong attempts preceded this, both corrected by rendering rather than reasoning.
     The original conversion was `spread / radius * 100`, which isn't a percentage of anything real:
     on a live layer (blur 34.9, spread 79) it computed 226%, clamped to 100, and imported with
     `intensity: 1` and its radius still at 34.9. The second attempt decomposed Figma's "expand by
     `spread`, then blur by `radius`" onto IDML's `Size = radius + spread` /
     `Spread = spread / (radius + spread)` — arithmetically sound, and it did import as
     `radius 113.9pt, intensity 0.69`, but it still looked wrong. A live intensity sweep (0 / 50 /
     100 at fixed radius, rendered and compared) showed why: Affinity's shadow has **no expansion
     term at all** — `intensity` only trades blur for solidity *within* the same radius, and does so
     strongly non-linearly, with 50% still reading as almost entirely soft and only ~100% going
     solid, by which point the shape has rounded off. Figma's large solid core with a soft rim is
     therefore not expressible as any (size, intensity) pair, so such shadows are baked to pixels
     instead of shipping one that doesn't match. A spread too small to perceive (≤10% of the
     shadow's total reach) still maps live, and a negative spread — which only contracts — does too,
     so ordinary shadows (the overwhelming majority, at spread 0) keep full editability.
  2. **Two shadows of the same kind on one layer silently lost one.** IDML gives an object exactly
     one `DropShadowSetting` slot and one `InnerShadowSetting` slot; emitting two of the same
     element meant the extra was dropped — confirmed on a real ellipse that had two Figma drop
     shadows and imported carrying only one. Stacked shadows are a deliberate design choice, so a
     missing layer is a wrong picture rather than a smaller one: such a node is now rasterized
     whole, preserving what Figma actually showed. One drop + one inner still map live (different
     slots), and a hidden duplicate doesn't occupy a slot.
  3. **A rotated rectangle/ellipse always rasterized, taking its editable shadow with it.** Rotation
     and mirror/flip were lumped into one `hasRotationOrFlip` check, so anything matching became a
     PNG. Tracking them separately made a pure rotation representable natively (IDML's
     `ItemTransform` carries a real rotation matrix, as this exporter already relied on for text
     frames), and that worked in isolation — verified live at 0° / +30° / −25°, all importing as
     vector `ShapeNode`s with correct angles and intact `OuterShadow` effects. **However it has been
     REVERTED**: on a real 16-page deck it changed which nodes take the vector path through the rest
     of the walker, and one page came back with 35 of ~115 vector paths missing and a decorative star
     pattern rendering as tangled fragments. An export taken before any of the day's changes renders
     that same page perfectly, confirming a genuine regression (an earlier claim that the artefact
     was pre-existing rested on a weak point-count heuristic and was wrong). The cause of the dropped
     paths was not identified, so rotated rect/ellipse rasterize again exactly as before rather than
     ship a deck that renders incorrectly. `idmlRotationParts`/`rot` and `idmlElementAabb` are left
     in place — inert for shapes now, both still correct — so this can be switched back on cheaply
     once the dropped-path cause is understood.

  The same live readback also confirmed two cases previously flagged as untested: effects on **text
  frames** (`FrameTextNode`) and on **groups** (`GroupNode`) both arrive as real editable effects.
- **Dropdowns replaced with a custom control — the open menu's hovered row was still system blue.**
  `option:checked` correctly took the accent, but the *hovered* row stayed the OS blue no matter
  what the CSS said: Chromium draws the open `<select>` as a native popup that ignores
  `option:hover` entirely, and `accent-color` doesn't reach it either (confirmed in a real Figma
  plugin window, not assumed). The only fix is to stop using that popup, so the native `<select>`
  is now kept in the DOM as the single source of truth — hidden, but still authoritative — with a
  styled trigger and menu drawn over it. Nothing else in the file needed changing: every `.value`
  read, `selectedIndex`, and `change` listener behaves exactly as before, because a real `change`
  event is dispatched on each pick. The two states are now deliberately distinct and both
  accent-derived: the current value is the solid accent with near-black text, and hover /
  keyboard-focus is a soft ~22% accent wash carrying white text (regenerated per target from the
  active accent, so it can never fall back to blue). Keyboard support included (arrows, Enter,
  Escape, outside-click). Verified live in both targets: hover reads `rgba(255,154,0,0.22)` on
  Illustrator and `rgba(167,241,117,0.22)` on Affinity, with no blue anywhere in the open menu.
- **"How to Use" showed the Illustrator workflow on the Affinity tab.** The panel was static
  Illustrator markup regardless of target, so Affinity users were told to open a `.svg` and run
  `.jsx` scripts their export doesn't even contain. Both the title and the steps are now per-target;
  Affinity gets its own (Export → keep `.idml` and `Links/` together → `File > Open` → what you get
  → what rasterizes and where to check it). The legend below the options is per-target for the same
  reason: it still claimed "Effects rasterized to PNG", which is no longer true now that Drop/Inner
  shadows arrive as live editable effects. Its "Vectors & shapes" dot was also a leftover hardcoded
  `#4a9eff` that the earlier accent sweep missed (it sits on a `.dot`, not an interactive control)
  and now follows the accent; the green/amber/red dots stay fixed, since those are semantic
  pass/warn/fail colours in the DPI scan rather than brand accents.
- **Outline Text restored for Illustrator, hidden for Affinity.** It had been removed outright,
  which was too broad — the Affinity finding (Affinity's IDML importer can't represent a shape with
  a real hole, so every countered letter imported visibly distorted) never applied to Illustrator,
  where it's a genuine native capability: Figma's own `exportAsync` `svgOutlineText` flag produces
  true vector glyphs with correct counters. The checkbox is back, unchecked by default, visible only
  on the Illustrator tab, and `ui.html` forces the flag false for Affinity regardless of the box's
  retained state so switching tabs with it ticked can't quietly send it to the target that renders
  it wrong. Note it is a real trade: the JSX step rebuilds editable Illustrator TextFrames from live
  `<text>` elements, which an outlined SVG no longer has — ticking this swaps editable text for
  locked vector artwork, by choice.
- **Grid Configuration (Frames per Row / Gap Spacing) was dead UI for Affinity**: spotted by a real
  user while re-checking this session's removal work. The panel stayed visible and its values were
  still sent regardless of export target, but the Affinity/IDML path never consumed them — the
  shared `gridCoords` loop in `code.js` computes an x/y grid position per frame, but the Affinity
  branch's `frame-data` message only ever carried `frameW`/`frameH`/`elementTree`/`scaleFactor`, and
  even the chunk-splitting those two fields can trigger doesn't fragment the IDML output (frames
  accumulate into one global array and get built into a single `.idml` regardless, one page per
  frame). Real, used values for Illustrator's own grid canvas layout — not touched there. Now
  hidden (`#gridConfigGroup`) whenever the Affinity tab is active, shown again for Illustrator.
- **Custom Width sizing silently did nothing for Affinity exports — real bug, now fixed.** Spotted
  by a real user asking to verify document sizing. `computeFrameScale` (code.js) already computes
  the right per-frame scale factor from Size Mode/Custom Width (inch/cm/mm/multiplier), and the
  Illustrator/SVG path already applies it — but `walkFrameElement`, which builds the ENTIRE
  Affinity/IDML element tree, never received it at all: every position, size, corner radius, stroke
  weight, and vector-path point came out at native Figma px regardless of what was selected, so
  "Actual Size" (the default, scale factor 1) looked correct by coincidence while any real Custom
  Width setting was silently ignored. Fixed by threading the scale factor through as a new
  `pageScale` parameter, folded into the function's own existing per-node `scaleX`/`scaleY` (which
  `extractTextDataWA` already multiplies fontSize/lineHeight/letterSpacing/paragraphSpacing/
  strokeWeightPt by, so text needed no separate change), plus the frame's own `frameW`/`frameH`
  now pre-scaled at the same source before being sent to the IDML page-size builder. Caught and
  fixed a real variable-shadowing bug while wiring this in: the new scale variable was first named
  `ps`, which collided with a pre-existing local parameter of the same name inside the
  branching-vector-topology `.map()`/`.some()` callbacks (multi-subpath handling) — would have
  silently multiplied coordinates by a subpath *object* instead of the scale number in that one
  code path. Renamed to `pageScale`/`pgScale` throughout to remove the ambiguity. Verified three
  ways: (1) called the real, patched `walkFrameElement` directly against mock Figma nodes — a plain
  rect, a FRAME with a nested child (confirming the scale threads through recursion), and the exact
  branching-vector case that had the shadowing bug — all produced exactly the expected scaled
  coordinates; (2) fed matching pre-scaled data through the real, unmodified `buildIdmlPackage` to
  produce a real `.idml`, and inspected the raw XML (`GeometricBounds`, `ItemTransform`) directly;
  (3) loaded that `.idml` into a live Affinity instance and read back the actual page size, and the
  placed rectangle's real position and size via script introspection — all matched the intended
  scaled values exactly (e.g. a 0.5x scale on an 800×600 native frame containing a rect at native
  (100,100,200,150) produced a real 400×300pt page with the rect at exactly (50,50), sized 100×75pt).

- **Figma effects were silently LOST on every Affinity export — now real, editable layer effects.**
  `walkFrameElement` never read `node.effects` at any point, so a rectangle, ellipse or text layer
  carrying a drop shadow exported completely flat, with no shadow and no warning. Effects only
  survived by accident, when a node happened to rasterize for some unrelated reason (image fill,
  mask, unparseable vector) and Figma's own PNG render baked them in — which is why the same shadow
  could appear on one layer and vanish on the next. A source comment asserting *"IDML has no
  shadow/blur equivalent"* turned out to be wrong for shadows, and that assumption is what kept this
  hidden. Established the real behaviour by building probe IDML packages carrying every InDesign
  effect type, importing them into a running Affinity, and reading each node's
  `layerEffectsInterface` back: `DropShadowSetting` → a real `OuterShadowLayerEffect`,
  `InnerShadowSetting` → a real `InnerShadowLayerEffect`, `OuterGlowSetting`/`InnerGlowSetting`/
  `BevelAndEmbossSetting` likewise — while `SatinSetting`, `FeatherSetting` (3 mode variants),
  `DirectionalFeatherSetting` and `GradientFeatherSetting` all imported with **zero** effects
  attached, silently discarded. Figma's Drop shadow and Inner shadow are now emitted as live
  `DropShadowSetting`/`InnerShadowSetting` inside the `<TransparencySetting>` block the exporter
  already wrote, fully editable in Affinity's FX panel. Attribute semantics were measured, not
  assumed: `Size` → radius (exact 1:1 in points), `Distance` + `Angle` → offset (**`XOffset`/
  `YOffset` are ignored entirely by the importer** — emitting only that pair does nothing),
  `Opacity` 0–100 → 0–1, `Spread` → `intensity`. The angle rule was derived from a live sweep of
  0/45/90/180/270 — InDesign's `Angle` is the direction the *light* comes from, so with Figma's
  y-axis pointing down it is `((atan2(dy, −dx) × 180/π) + 360) mod 360`; Affinity re-expresses it
  internally as `(180 − Angle) mod 360` and applies that itself, so it must not be pre-converted.
  One real trap found and handled: `EffectColor` is honoured **only if the referenced swatch already
  exists in `Graphic.xml`** — a dangling reference is silently swapped for black with no error
  (a red shadow came back pure black until a real red swatch existed), so every effect colour is now
  routed through the same `registerColor` registry fills and strokes use. Effects scale correctly
  with Custom Width, since they ride on the walker's existing `scaleX`/`scaleY`.
- **Every other Figma effect now rasterizes instead of disappearing.** Layer blur (including
  Progressive), Background blur, Noise, Texture, Glass and Shader have no representation in the
  interchange format at all — feather is an edge fade, not a content blur, so it is the wrong target
  even though it is the only "soften" primitive available (and Affinity discards it regardless). Any
  layer carrying one of these is now baked to a 4x PNG by Figma's own renderer, placed via
  `absoluteRenderBounds` so a blur or glow's bleed isn't clipped at the shape's edge. Invisible
  effects are correctly ignored, and a rasterized element has its live-effect list cleared so a
  shadow that is already baked into the pixels is never *also* emitted as a live effect and drawn
  twice. Each rasterized layer is listed with its effect types in
  `Affinity_Debug_RasterFallbacks.txt`. Verified end-to-end through the real patched code: a frame
  with drop-shadow / inner-shadow / blur / noise children produced two live effects with exactly the
  intended colour, radius, offset, angle and opacity (including a genuinely red shadow) and two
  correctly rasterized images, confirmed both by reading the imported document back through
  Affinity's scripting API and by rendering the spread.
- **Illustrator's export path is unchanged and still rasterizes every effect** — deliberately. Its
  only route to live effects would be `pageItem.applyEffect()` from the companion JSX script, whose
  XML format is undocumented and community-reverse-engineered, and which could not be executed or
  verified here. Figma's own SVG shadow export is separately long-broken (it emits `feBlend` rather
  than `feDropShadow`, and Illustrator shows no shadow at all), so rasterizing remains the correct
  behaviour there until the JSX route can be tested against a real Illustrator install.

### Removed
- **Floating-artboards companion script, removed entirely (scope decision).** Built, iterated, and
  fixed across several real bugs this session (`Affinity_Arrange_Artboards_EXPERIMENTAL.js`'s grid
  settings being ignored; its `createArtboardRetry` x/y never actually being applied to the created
  rectangle; its mid-flow `app.alert()` being application-modal and leaving the user stuck with no
  way to follow its own instructions) — but on reflection, the plugin's actual job is the `.idml`
  file itself: a fully editable, multi-page Layout document with real named colour swatches and real
  named character styles already intact. Converting that into floating per-frame artboards would
  always have meant a copy/paste into a fresh document, and Affinity's scripting SDK has no
  swatch/palette or character/paragraph-style API at all, in either direction (confirmed directly
  against the SDK) — so that fresh document could never come out with the NAMED references
  populated no matter how the script was written, only the plain color/font/size on each object.
  Rather than ship a convenience feature with a permanent, unfixable asterisk on it, removed it
  completely: the script itself (`Affinity_Arrange_Artboards.js`), the export-time code that baked
  real page dimensions/grid settings into it and bundled it into the ZIP, and the
  "Optional: floating artboards" section of `AFFINITY_README.txt`. Anyone who wants floating
  artboards can still select-all/copy/paste into a new document and arrange them by hand in
  Affinity's own UI — just not as a plugin-provided script. `CONTEXT.md` updated to match.

### Known limitations
- Font-substitution wrap-point divergence for naturally-wrapping paragraphs can still shift a word to
  the line above/below versus Figma's own render, since Affinity resolves fonts by name only.
- A subpath containing an SVG arc (or any command outside `M/L/H/V/C/S/Q/T/Z`) still rasterizes —
  only the branching-multi-subpath case (parseable subpaths, disconnected topology) was fixed.

## [2.10.0] - 2026-08-09

> Note: the UI version label stayed at `v2.9.10` through all of this work (several commits landed
> without a version bump) — this entry consolidates everything shipped since [2.9.11](#2911---2026-08-04)
> up to the label actually being bumped to `2.10.0`.

### Added
- **Image DPI Preflight**: New "Scan Image DPI" button and results modal. Reads each placed image's
  *true* source resolution via `figma.getImageByHash().getSizeAsync()` — the export pipeline never
  did this before; `exportAsync` always renders at the requested `imageDpi/72 × frameScale`
  regardless of the source's real pixel count, so a low-res photo was silently upsampled to a
  "300 DPI" PNG with no signal anywhere that it happened. Reports effective DPI per placement
  (accounting for FILL/FIT/CROP/TILE fill scale modes), a pass/warn/fail verdict, the exact source
  pixels needed to reach target, and the largest size the current source can safely print at. Export
  now does a two-stage confirm ("Export Anyway") when a matching scan found failures. Full writeup:
  [image_dpi_preflight.md](docs/image_dpi_preflight.md).
- **Numbered vertical-align workflow**: the two companion scripts for Illustrator's non-scriptable
  Area Type vertical-alignment setting are now `01-create-artboards-and-merge-text.jsx`,
  `02-select-center-align.jsx`, `03-select-bottom-align.jsx` so the manual steps read in order.
  Both companion scripts now unlock/unhide their target frames and any locked/hidden ancestors
  before selecting, zoom the view (`fitall`) so the selection is actually visible on canvas, and
  report the real post-selection count instead of the attempted count. Full writeup:
  [vertical_align_workflow.md](docs/vertical_align_workflow.md).
- **"How to Use" panel**: expanded from 4 to 5 steps to describe the current 3-script workflow,
  including the conditional vertical-align step.

### Fixed
- **Multi-segment text corruption**: text boxes with 3+ differently-sized font runs merged into one
  frame could get the wrong font/size applied to the wrong characters. Two arithmetic heuristics for
  tracking how synthetic line-break characters shift Figma's original character indices were each
  disproven by real exports; replaced with `resolveSegmentStarts()`, which searches the actual
  merged Illustrator text for each segment's own opening characters instead of counting insertions.
  Full writeup: [multi_segment_text_corruption_fix.md](docs/multi_segment_text_corruption_fix.md).
- **Area-text top gap**: reproduced Figma's "Vertical trim" (Standard vs. Cap-height-to-baseline)
  using Illustrator's own `areaTypeOptions.firstBaseline`, which uses the real font's metrics,
  instead of an approximated padding offset that didn't scale consistently across fonts/sizes.
- **Artboard mis-assignment on grid layouts**: text landing on the wrong artboard in multi-row/
  multi-column decks, root-caused to `Artboard.artboardRect` being read under a different
  `app.coordinateSystem` than the item bounds it was compared against. See
  [pipeline_fidelity_reference.md](docs/pipeline_fidelity_reference.md) Part 1.
- **Point Text CENTER/RIGHT mispositioning**: `"Brand Manifesto"`-style CENTER text with non-zero
  letter-spacing now recenters using Figma's true box center after tracking has settled, instead of
  trusting Illustrator's own SVG-import centering (which mis-centers for that specific combination).
- **Auto-width RIGHT text drift** and a **multi-color flattening bug** where mixed-color runs could
  collapse to a single color during the merge pass.
- **Vertical-align companion script selection count**: the alert's reported count could exceed the
  actual number of frames selected on canvas, because a frame on a locked/hidden layer silently
  failed to select. Fixed by unlocking/unhiding before selecting and counting the real post-selection
  result.
- **Character style name decimals**: font sizes derived from scaled component instances could show
  long raw floats (e.g. `10.3220081329346pt`) in generated Character Style names — rounded to 1
  decimal for display; the actually-applied size elsewhere is untouched.

### Changed
- **~6x JSX pipeline speedup**: cached every artboard's rect once (`CACHED_ARTBOARD_RECTS`) instead
  of re-reading the host-app property on every text block; skip `setActiveArtboardIndex` when the
  target artboard is already active; compute each group's "has a TID ancestor" flag once while
  descending the tree instead of walking back up for every group; memoized `findMeta()`; cached
  `.textRange.characters`/`.length` lookups instead of re-resolving them per loop iteration.
- **Area-text box sizing**: near-zero padding (to stop Illustrator wrapping lines differently than
  Figma), with a small measured height buffer (~2% of box height) added back to fix the overset that
  introduced, plus a small width shrink for JUSTIFIED text specifically to better match Figma's line
  breaks (a partial, not fully pixel-perfect, fix).
- **Removed the "Variable font fixes: N" line** from the summary alert — it's a legacy Arial-
  placeholder safety-net pass (STEP 4c) that runs after the main typography pass already applies
  every font including variable ones from metadata, so it's structurally always 0 in practice.
- **Diagnostics moved out of the alert box**: previously dumped inline (unreadable, couldn't be
  resized/scrolled); written to `pipeline-diagnostics.txt` next to the document. All temporary
  diagnostic scaffolding from the multi-segment-corruption investigation (`_fixDiag`,
  `_segShiftDiag`, `_rawSegDiag`, `_readbackDiag`, the diagnostics file writer) has since been
  stripped entirely — the real fixes (`resolveSegmentStarts` and its arithmetic fallback) stayed.
- Removed dead Action Manager scaffolding (`ensureVAlignAction` and friends) left over from an
  abandoned automation attempt at scripting Illustrator's Area Type vertical-alignment setting
  directly — see [vertical_align_workflow.md](docs/vertical_align_workflow.md) for why that approach
  doesn't work and what replaced it.
- **Default plugin window width**: 320px → 450px, so the "How to Use" and DPI Preflight panels have
  room to wrap text properly.
- **Modal corner-clipping fix**: both modals' top/bottom-right corners rendered square instead of
  rounded because the whole modal box (header + content) was one scroll container, squaring off the
  corners with the scrollbar track. Split into a fixed header and a `.modal-scroll` content area,
  with the outer box `overflow: hidden` so it clips the scrollbar inside its own border-radius.

## [2.9.11] - 2026-08-04

### Fixed
- **ExtendScript Text Color Preservation**: Fixed issue where text fill colors (white, custom colors) reverted to default black during text frame moves and style applications. Implemented per-character deep color cloning (`saveColors`/`restoreColors`) that protects all character colors across `.move()` and `applyTo()` calls.
- **Character Style Naming**: Fixed Character Styles panel showing placeholder `ArialMT 5.04pt` names. Style names are now generated from Figma metadata (`meta.ff` & `meta.fs`), producing clean names like `Reddit Sans Condensed Bold 38pt` and `Pramukh Rounded Variable Bold 10.3pt`.
- **Merged Frame Metadata Lookup (`[ID]__MULTICOLOR__`)**: Fixed bracket naming syntax on merged text frames (`[ID]__MULTICOLOR__`) so `findMeta()` successfully matches metadata. This restores strict Figma line-height (`meta.lh`) overrides and resolves text line squishing/overlapping.
- **Area Text Box Padding**: Added 50pt vertical padding to `rebuildAsAreaText` to prevent text overset (`[+]` red icon) when Figma fixed-height bounds differ from Illustrator leading.

## [2.9.10] - 2026-08-03

### Fixed
- **Variable Font Weight Distortion Bug**: Solved the issue where variable fonts (e.g. *Pramukh Rounded Variable*) imported into Illustrator as Black (900 weight) instead of preserving their target weights (Bold/Semibold/Light). Implemented an `Arial` SVG placeholder strategy to bypass Illustrator's native SVG importer variable font axis lock, followed by an automated per-character PostScript font re-assignment pass in the JSX script (Step 4c).
- **Unicode Line Separator Crash**: Sanitized `\u2028` and `\u2029` characters in metadata JSON strings to prevent Adobe ExtendScript engine parsing crashes.
- **Robust Font Score Matching**: Enhanced `getExactFont` fuzzy scoring to handle PostScript name variations across custom variable font installations.

## [2.9.6] - 2026-07-21

### Fixed
- **Pattern Fill Deletion Bug**: Removed legacy aggressive swatch cleanup from the Illustrator JSX script (`cleanupUnwantedSwatches`) that was accidentally destroying valid Figma pattern and image fills (e.g. `f0_pattern0...`) during import. Background patterns now render flawlessly.

## [2.9.4] - 2026-07-21

### Fixed
- **Clipping Mask Scaling Bug**: Solved the notorious "scaled in" image bug where masked photos exported stretched in Illustrator. The plugin now guarantees the extraction of full 100% uncropped PNGs by exporting a temporary *unmasked clone* of the image node, ensuring a perfect 1:1 pixel coordinate map with the SVG unclipped bounds.

## [2.9.2] - 2026-07-21

### Fixed
- **Clipping Mask Position Bug**: Removed aggressive manual centering math for masks, instead relying on the native absolute coordinates of the unclipped original image, fixing Illustrator coordinate offset issues.

## [2.9.1] - 2026-04-20

### Fixed
- **Catch-All Effects Rasterization**: Expanded effect detection to automatically rasterize any layer with visible effects (Drop Shadows, Inner Shadows, Noise, etc.). This ensures visual fidelity in Illustrator, which cannot natively render SVG filters.

## [2.9.0] - 2026-04-20

### Added
- **Smart Multipart Segmentation**: The plugin now automatically segments large exports into multiple files (Part 1, Part 2, etc.) if the grid exceeds a 14,000pt safe-canvas boundary.
- **Intelligent Grid Optimization**: Automatically pivots to a square-ish matrix if the requested "Frames per Row" would cause an "Artboard out of bounds" error in Illustrator.
- **Improved UI Defaults**: "Actual Size (1x)" is now the default sizing mode, with custom width controls hidden by default for a cleaner workflow.
- **Clean Swatch Naming**: Swatches in Illustrator now use standardized names: "Hex FFFFFF" for digital and "C M Y K" signatures for print, removing legacy prefixes.

### Fixed
- **Canvas Clipping**: Resolved issue where large batch exports were chopped off by Illustrator's 32k limits by enforcing a strict 14k safe-zone per SVG file.
- **Grid Origin Sync**: Reset SVG coordinates to absolute 0,0 to ensure Illustrator places the grid predictably in its main quadrant.

## [2.8.1] - 2026-04-19

### Added
- **Smart Auto-Wrap Guard**: Initial logic to force line breaks if the cumulative X-position reached Illustrator's canvas limit (further optimized in 2.9.0).
- **Glassmorphic UI Elements**: Redesigned the "How to Use" guide with a modern card-based blur effect.
- **Streamlined Layout**: Removed redundant header titles and moved progress tracking to the footer.


## [2.8.0] - 2026-04-19

### Added
- **Live Progress Bar**: Real-time percentage and status updates during the export cycle.
- **Font Manifest Generator**: Automatically creates `fonts.txt` in the ZIP root listing all used fonts.
- **Font Risk Warning**: UI alert and manifest logging for missing fonts in the Figma document.
- **Improved "How to Use" Guide**: A concise, 4-step modal for faster onboarding.
- **Scale Multiplier**: New unit in Custom Width to allow scaling by a simple multiplier (e.g. 2x, 1.5x).
- **Auto Layout Z-index Fix**: Resolved bug where outlined strokes shifted positions in Auto Layout stacks.

### Changed
- Increased UI window height to 750px for better visibility of status messages.

## [2.7.1] - 2026-04-17

### Fixed
- **CMYK Mode Detection**: Switched from unreliable SVG marker groups (stripped by Illustrator's importer) to filename-based detection using `_CMYK`/`_RGB` suffix. Menu command `doc-color-cmyk` now deferred to end of script to prevent cascade failures if dialog is dismissed.
- **Character Styles Not Applied**: Fixed ancestor chain walk to search up to 12 levels instead of just immediate parent. Illustrator's SVG import creates deeply nested clip groups and style wrappers; the `__STYLE_` tag now found anywhere in hierarchy.
- **Robust Style Creation**: Separated character style creation from attribute copying. A failed font or color assignment no longer voids the entire style—each attribute is wrapped in its own try/catch.
- **SVG Content Not Visible**: Ensured viewBox dimensions match actual frame boundaries (fixed in 2.7.0 but confirmed working end-to-end).

### Changed
- CMYK conversion moved to Step 5 (end of script) with `app.documents.length` guards to prevent "no document" errors.
- Removed dependency on inline SVG marker groups; filename suffix is sole source of truth for color mode.

## [2.7.0] - 2026-04-16

### Added
- **Pro Feature Control Panel**: Completely overhauled UI with dedicated sections for Grid Configuration, Sizing & Format, and Output Processing.
- **Native CMYK Document Support**: Added option to export for Print (CMYK). The Illustrator script now automatically initializes a true CMYK document and migrates artwork—no manual profile selection needed.
- **Strict Integer Color Values**: All CMYK color conversions are now forced through `Math.round()` to ensure zero decimal values in Illustrator panels.
- **Advanced Frame Sizing**: Support for actual 1x sizing or custom width inputs in **Inches, CM, or MM**.
- **Intelligent DPI Scaling**: Selectable image resolution (72, 150, or 300 DPI) that scales dynamically based on the final frame's output size.
- **Native Illustrator Symbols**: Components and Instances from Figma are now automatically converted into **Native Illustrator Symbols** (Masters and Instances) in the `.ai` file.
- **Custom Grid Control**: Directly set "Frames per Row" and "Gap Spacing" via the plugin UI.
- **Layer Organization**: The Illustrator script now creates a **dedicated layer for each artboard**, keeping the workspace organized.
- **Figma Frame Naming**: Artboard names now use original Figma frame names instead of generic sequences.
- **Processing Toggles**: New UI checkboxes for "Outline Strokes", "Outline Text", and "Strip Hidden Layers".

### Changed
- Increased plugin window height to 520px to accommodate professional controls.
- Improved frame detection logic in the JSX script with a dual-mode fallback to support both old and new export formats.
- Prefixed internal frame group IDs with `FRAME__` for high-reliability artboard processing.

## [2.6.0] - 2026-04-14

### Added
- **Real-time Selection Tracking**: Plugin UI now updates instantly when selection changes in Figma.
- **"Actual Size" Export Option**: Added toggle to export at 1:1 pixel scale or custom inch width.
- **Global Swatch Reconstruction**: Automatically maps Figma colors to named, Global (Spot) Swatches in Illustrator for easy document-wide updates.
- **Named Character Styles**: Automatically mapping Figma text styles to named Illustrator Character Styles with proper naming.
- **SVG Pattern Cleanup**: Automatically removes junk "pattern" and "image" swatches generated during SVG import.
- **Large-File Optimization**: Implemented a 4-pass processing engine in the JSX script to handle documents with 30,000+ items without crashing.
- **Paragraph Justification Fixes**: Restored and improved text alignment engine to support true paragraph justification (Center/Right) even after Character Style application. Single/merged text frames now convert to Area Text to prevent point-anchor jumps and survive style updates.
- **JSX Scoping Fix**: Resolved a critical scoping bug where document references were lost during nested function calls.

### Changed
- Reorganized UI to accommodate new scaling options.

## [2.5.0] - 2026-04-13

### Changed
- Adjusted grid logic to use 8 frames per row instead of 5 for wider canvas utilization.
- Centered the overall SVG export layout around `(0, 0)` canvas coordinate internally to prevent Adobe Illustrator from refusing to open files due to maximum canvas boundary errors.
- Default `viewBox` scale down to `1x1` inches to forcefully bypass Illustrator's initial large-file coordinate block logic upon import.

### Added
- Initial version tracking setup
- Export frames as SVG with editable text
- Image export with proper linking for Illustrator
- Text alignment preservation
- Mask-to-clipPath conversion for Illustrator compatibility
- Rasterization detection for complex effects (blur, blend modes)
- Progress tracking in UI during export
- **Scalable export**: specify width in inches for print-ready output
- **One-click Illustrator processing**: `CreateArtboardsAndMergeText.jsx`
  - Auto-creates artboards from clipping paths (exact sizing, no white edges)
  - Merges split text frames with proper alignment
  - Sequential artboard naming from Figma frame names

### Fixed
- Removed invisible `__frame_bounds__` rectangle that appeared when scaling up
- Simplified SVG output by removing unnecessary marker elements

### Features
- Exports text as editable text (not outlined)
- Preserves layer names as SVG IDs
- Handles complex effects by rasterizing
- Fixes Illustrator text rendering issues
- Converts SVG masks to clipPaths for Illustrator

### Technical
- Images exported as linked files (not embedded) for better Illustrator compatibility
- Chunked byte processing for large exports
- Async export with progress updates
- Alignment fixing for text boxes
