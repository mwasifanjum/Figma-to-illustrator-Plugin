# CONTEXT.md - Project State

## Project Overview
**Name:** Figma to Illustrator / Affinity (Figma Plugin) — renamed from "Figma to Illustrator" in
v3.1.0 to reflect the native Affinity `.idml` export path added alongside the original
Illustrator one. `manifest.json`'s `id` is unchanged across the rename.
**Objective:** Seamlessly export Figma designs to Adobe Illustrator (and, as of the Affinity export
path, Affinity Publisher directly) while maintaining editable text and organizing frames into a
manageable layout.

## v4.0 (2026-12-06)
Affinity gained live shadows closer to Figma and its own **Editable effects** switch (off: shadows become pictures grouped with their
shape). Gradient direction fixed. Read pipeline_fidelity_reference.md Part 14 before touching the Affinity effect code.

## v3.6 (2026-12-05)
Illustrator gained the optional **Editable effects** toggle (drop/inner shadow, layer blur), fixes for outlined strokes, shadowed image
fallbacks, alpha masks and CMYK exports, and a large speed-up. Read pipeline_fidelity_reference.md Part 13 before touching effects, the
CMYK step (must stay last) or any loop over document items.

## "Brain State" as of v3.5 (2026-11-15)
**2026-11-14 — Illustrator path audited against a real nested-frame deck.** Method: Figma frame screenshots vs
the live Illustrator result through the Illustrator MCP, plus exact property reads — see
[docs/illustrator_svg_import_findings.md](docs/illustrator_svg_import_findings.md) §9. That session found and
fixed eight stacked bugs (nested-frame metadata origin, swatch poisoning, force-filled clipping paths,
mask-node stroke outlining, rotated raster placement, dropped mask-group children, text fill-opacity,
blend-mode/background-blur handling — [pipeline_fidelity_reference.md](docs/pipeline_fidelity_reference.md)
Part 11) and cut the JSX from **339.9 s to 25.3 s** (the cost was `app.redraw()` in the progress bar, Part 9
update). The JSX now ends with a Timing + Merge-loop breakdown — **ask for a screenshot of it before
optimising anything.** Not yet re-run end to end from inside Figma: the background-blur backdrop bake and the
fill-opacity/`meta.fo` path. Multi-line area text was ~0–5 px low; pixel-align (**always on**, the option was removed 2026-11-16)
fixes it (verified ±1 px on decks and a 37-frame test file). Remaining visible difference: page-14 photo fade band. Reminder (hard-won): the JSX is **not optional** — the raw SVG import is one artboard with one text
object per line; and real font names must not be sent to the SVG importer (variable fonts).

Earlier state (as of v3.1.1, 2026-09-24):
Full pixel/typography fidelity for the text pipeline is now considered **solved and documented** —
see [docs/pipeline_fidelity_reference.md](docs/pipeline_fidelity_reference.md), the master reference
tying together artboard placement, variable fonts, multi-color/multi-size text, alignment
persistence, multi-segment corruption, performance, and the new Image DPI Preflight feature. Read
that document (and the `docs/*.md` files it links to) before making further changes in this area —
most "new" text bugs turn out to be a variant of a root cause already diagnosed there.

The current frontier is **image quality**, not text: the export always renders every placed image at
the requested DPI regardless of the source bitmap's true resolution, so a low-res photo silently
prints soft with no warning. The new **Image DPI Preflight** scanner (`Scan Image DPI` button) closes
that blind spot — see [docs/image_dpi_preflight.md](docs/image_dpi_preflight.md). Actual upscaling
was deliberately deferred (see that doc for why a naive resample wouldn't help).

**A second, independent export path now exists: native Affinity `.idml`.** Alongside the SVG+JSX/
Illustrator pipeline above, `ui.html` also builds `Figma-Export.idml` directly — real editable text,
named colour swatches, character styles, and linked images, opened straight in Affinity with no
Illustrator step. It has its own bundled `AFFINITY_README.txt`. The plugin's job ends at that
`.idml` file — a fully editable, multi-page Layout document — by deliberate scope decision; a
floating-per-frame-artboards companion script was built, tested, and then removed entirely
(Affinity's scripting API has no swatch/character-style API at all, so a script-driven copy into a
fresh document could never carry those NAMED references over — only the plain colour/font/size on
each object, which was judged not worth the extra step and confusion). This session took its **text fidelity from "looks close" to
verified-correct against a real 54-page client deck**: leading, RGB/CMYK document colour mode, blank-
line sizing, a bare-CR-misread-as-line-break bug, and (finally) line arrowheads were all found and
fixed — see the CHANGELOG's `[Unreleased]` entry for the full root-cause writeups. Verification
method for this path is different from the JSX one: read the *live opened document* back via
Affinity's own scripting API (`story.getGlyphAtts()`/`getParagraphAtts()`, `Document.format`,
`lineStyleInterface.lineStyleDescriptor`) rather than trusting a render, since several of these bugs
were invisible-by-eye until measured. Still open: font-substitution wrap-point divergence (IDML
references fonts by name only, so Affinity's installed cut of e.g. "Inter" can measure subtly
differently than Figma's).

**v3.1.1** closed out a real-world stress test of the Illustrator/SVG+JSX path's text pipeline on a
dense restaurant-menu export: rotated section labels, letter-by-letter-styled dietary tags, and
paragraph/heading gap spacing all had genuine (unrelated) bugs that a simpler test deck never
exercised. The gap-spacing investigation in particular is a good case study in this project's
"measure, don't guess" discipline paying off slowly: the visible symptom (a gap looking wrong)
had FOUR separate contributing bugs, and each fix that looked complete on paper still failed to
change anything live until the next one underneath it was found — the actual final root cause
(Illustrator silently discarding a `.leading` write because `autoLeading` was never disabled) was
only found by temporarily re-enabling the JSX's normally-stubbed `logMsg` and doing a live
write-then-read-back probe on a real character. See CHANGELOG `[3.1.1]` for the full chain.

## Completed Tasks
- [x] Initial development of `code.js` to handle SVG export with `svgOutlineText: false`.
- [x] Implementation of `ui.html` with JSZip for packaging assets.
- [x] Creation of the bundled `01-create-artboards-and-merge-text.jsx` Illustrator script for post-processing (previously `create-artboards-and-merge-text.jsx`, renamed with a step prefix in v2.10.0 — see below).
- [x] Successful image linking (linked PNGs instead of base64) to keep SVG files lightweight.
- [x] Text alignment preservation, including CENTER/RIGHT persistence through the merge → area-text → character-style pipeline (see `docs/text_alignment_recovery_log.md`, `docs/pipeline_fidelity_reference.md` Part 4).
- [x] Implemented Real-time selection tracking (UI updates instantly on selection change).
- [x] Implemented Scaling Modes: "Actual Size" (1:1) and "Scale to Width" (inches/cm/mm/multiplier).
- [x] Developed Metadata-Passing system: Figma style names are now preserved and baked directly into the generated `.jsx` (`BAKED_FIGMA_META`), bypassing Illustrator's destructive SVG import entirely.
- [x] Implemented Robust Style Reconstruction: works on documents with 30,000+ items using multi-pass processing.
- [x] Global Swatches: Swatches are now created as "Spot Colors" (Global) for document-wide editing.
- [x] Automatic Cleanup: Script removes junk pattern swatches generated during SVG import.
- [x] **Smart Multipart Segmentation / Grid Layout** (v2.9.0+): solved the original canvas-size limitation below — large selections now grid-layout and auto-chunk into multiple safe SVG files instead of hitting Illustrator's ~227in canvas boundary.
- [x] **Grid-layout artboard mis-assignment** (2026-08-05): text landing on the wrong artboard in multi-row/column decks — coordinate-system mismatch, see `pipeline_fidelity_reference.md` Part 1.
- [x] **Variable font weight preservation** — Arial-placeholder SVG import bypass + JSX per-character font re-assignment pass (`docs/variable_font_weight_mapping_learnings.md`).
- [x] **Multi-color / multi-size text runs** preserved through merge + character-style application (`docs/text_color_character_styles_learnings.md`, `docs/text_alignment_multicolor_log.md`).
- [x] **Multi-segment text corruption fix** (2026-08-08): `resolveSegmentStarts()` replaced arithmetic index-shift tracking with a content search — see `docs/multi_segment_text_corruption_fix.md`.
- [x] **Vertical-align companion-script workflow**: Illustrator's Area Type vertical-alignment can't be set via scripting; the plugin now tags affected frames and ships two guided companion scripts (`02-select-center-align.jsx`, `03-select-bottom-align.jsx`) — see `docs/vertical_align_workflow.md`.
- [x] **~6x JSX pipeline speedup** (2026-08-06): artboard-rect caching, active-artboard-skip, forward-computed TID-ancestor flags, `findMeta` memoization.
- [x] **Image clipping mask → Illustrator clipPath conversion**, full uncropped image preservation (`docs/image_clipping_mask_learnings.md`).
- [x] **Image DPI Preflight scanner** (2026-08-09): reports true effective DPI per placed image before export — `docs/image_dpi_preflight.md`.
- [x] **Affinity `.idml` native export path**: a second export target alongside SVG+JSX, with real vector geometry (bezier for single-subpath shapes, not bounding boxes), rounded corners, stroke-only shapes, vector clip masks, image cropping, and correct Justify mode.
- [x] **Affinity text fidelity fixes**: document-wide leading was being silently discarded by Affinity's importer, the RGB/CMYK selector had no effect on the imported document, blank-line height was wrong in two different ways, and a bare CR from pasted copy was misread as a paragraph break — see CHANGELOG `[Unreleased]`.
- [x] **Line arrowheads**: found the real `LeftLineEnd`/`RightLineEnd` value syntax (full PascalCase enum names) after every previous shortened guess silently failed — see CHANGELOG `[Unreleased]`.
- [x] **LINE nodes exporting as raster PNGs instead of real geometry**: `LineNode` has no `vectorPaths` at all (that's `VectorNode`-only); fixed by synthesizing `M 0 0 L width 0` — see CHANGELOG `[3.1.0]` and `figma-linenode-has-no-vectorpaths` memory.
- [x] **Rebrand to "Figma to Illustrator / Affinity", v3.1.0**: Beta tag removed, new brand icon, `AFFINITY_README.txt` trimmed, ancestor-search depth widened for the Outline-Text/swatch bug (best-effort, self-diagnosing via the JSX summary alert) — see CHANGELOG `[3.1.0]`.
- [x] **Outlined Text swatch binding (Illustrator)**: with **Outline Text** on, flattened glyph paths imported with correct color but unbound to named swatches. Four stacked root causes (all verified live via the Illustrator MCP) — full writeup in `docs/outlined_text_swatch_fix.md`: the `__SWATCH_` tag never reached the text glyph in the SVG (`applyAllTags` keyed on the original name, not the `TID_` clone id); Illustrator mangles `__SWATCH_` into spaces; `CompoundPathItem.fillColor` reads `null` on import so the glyph was skipped from the swatch pass; a nameless glyph could inherit a frame-level tag. See CHANGELOG `[Unreleased]`.
- [x] **White box behind the AEES star logo**: Figma emits the clip-rect fill (`<clipPath><rect fill="white">`), which Illustrator honours as a rendered fill. Stripped at the source with `stripClipPathFills()` — CHANGELOG `[Unreleased]`.
- [x] **Live editable Illustrator effects — prototyped then reverted**: the Illustrator path keeps **rasterizing all effects** (bake to Figma's render). A live-editable-effects prototype via `PageItem.applyEffect()` (Drop Shadow, Inner Shadow→Inner Glow, Gaussian Blur, Noise) was built and tested but reverted because Illustrator's engine can't match Figma (no spread, no true inner-shadow offset, different multi-shadow blending, and a ~2× blur-width difference). This mirrors the Affinity path's "bake the impossible" policy — CHANGELOG `[Unreleased]`.
- [x] **Compound shapes → real vectors (Affinity path)**: closed multi-subpath vectors (outlined text glyphs, `outlineStroke()` bands, boolean results) were rasterized to 4× PNG because "IDML can't represent holes" — disproven live via the Affinity MCP (the earlier test used invalid IDML). Now emitted as one compound item with depth-normalized winding (`waNormalizeCompoundWinding`, code.js + `renderShape` compound support, ui.html); **Outline Text and Outline Strokes re-enabled on the Affinity tab**. Verified end-to-end: plugin writer bytes → `.idml` → Affinity → clean donut hole. See CHANGELOG `[Unreleased]`.
- [x] **Rounded/pill clip masks (`clipsContent` + `cornerRadius` on a FRAME/GROUP/COMPONENT/INSTANCE) were always clipped to their plain bounding box, never the real rounded shape** — a badge/pill component whose color came entirely from a clipped sharp rectangle exported with square corners. Fixed by threading `cornerRadius` through the clip-rect plumbing (`clipRect.r`) and generalizing the closed-path clipper to a Sutherland-Hodgman clip against a flattened rounded-rect polygon when a radius is present (`idmlClipPolygonToConvexPoly`/`idmlRoundedRectClipPoints`, ui.html). Unrounded clips are byte-identical to before. **Live-verified**: the badge's background changed from a 4-point sharp rectangle to a 70-point real stadium shape in a live-opened Affinity document. See CHANGELOG `[3.1.0]` (or `[Unreleased]`, depending on when this lands).
- [x] **Rotated single-line labels (Illustrator path) rendered as a vertical stack of individual letters** — `injectTextMetadata` baked a rotated text node's `w`/`h`/`x`/`y` from its page-space AABB *after* rotation instead of its true local (pre-rotation) size, and never read `rotation` at all, both corrupting the rebuilt box size AND misclassifying a short rotated label as multi-line Area Text instead of Point Text (which the merge script leaves alone, correctly rotated by Illustrator's own SVG import). Fixed via `absoluteTransform`-derived rotation, same matrix convention already proven on the Affinity path. Live-verified on a real menu export (v3.1.1) — see CHANGELOG `[3.1.1]`.
- [x] **Individual characters in dietary-tag abbreviations rendered at the wrong size** — `resolveSegmentStarts()`'s content-search skipped any Figma style segment shorter than 2 characters (common for letter-by-letter styled abbreviations) and fell back to the already-disproven arithmetic index-shift estimator. Fixed by propagating position from the previous resolved segment instead (segments within one node are always contiguous). v3.1.1 — CHANGELOG `[3.1.1]`.
- [x] **Heading→body and dish-to-dish paragraph gaps (Illustrator path) — four stacked bugs, only fully fixed once all four landed**: (1) `paragraphSpacing` sampled once per node instead of per segment when mixed; (2) blank lines between paragraphs had no explicit height of their own; (3) the merge's `estLineHeight` used a blind 125%-of-font-size guess instead of Figma's real per-segment line-height, which also corrupted `newlinesCount`'s own rounding for any real line-height far from 125%; (4) the actual final root cause, found only via a live write-then-read-back instrumentation session: Pass 4's own per-segment leading write never disabled `characterAttributes.autoLeading` first, so Illustrator silently discarded the correct value and kept auto-computing ~120% instead — confirmed live (wrote 10.08, read back 7.56). v3.1.1, live-verified against the real menu export end-to-end — full root-cause chain in CHANGELOG `[3.1.1]`.
- [x] **Illustrator path: nested-frame text positions** (clone-vs-original frame origin, `code.js` `metaFrameAbs`) — text no longer lands off-artboard when frames sit inside Sections/frames. CHANGELOG `[Unreleased]` 2026-11-14.
- [x] **Illustrator path: swatch poisoning + force-filled clipping paths** (JSX `buildTagSearchName`, `recordColorMapping`, Pass 1/3) — wrong page colours and white boxes behind text. Live-verified via the Illustrator MCP.
- [x] **Illustrator path: masks, rotated rasters, blend modes, background blur, text fill-opacity** — see pipeline reference Part 11 (background-blur backdrop bake and `meta.fo` still ⚠ unverified from a live Figma run).
- [x] **JSX performance 339.9 s → 25.3 s** + always-on Timing / Merge-loop breakdown in the "Done!" alert — pipeline reference Part 9 update.
- [x] **Live-tested Illustrator SVG-import findings documented** (fonts static vs variable, no text boxes in SVG, native blend modes, text fill-opacity, filled clip paths): [docs/illustrator_svg_import_findings.md](docs/illustrator_svg_import_findings.md).
- [x] **Illustrator path: area-text vertical offset** — measured (point text ±1 px, rebuilt area text 0–5 px low, growing with size) and fixed by pixel-align text boxes (**always on since 2026-11-16; was an option, default ON since v3.5**) (`alignAreaTextBaselines`: SVG baseline vs an outlined-"H" probe). Verified on one deck: all 55 area layers within ±1 px, 25.3 s. Confirmed on a second deck + an 18-case test file; now default ON (v3.5). See pipeline reference Part 11.9.
- [ ] **Open (Illustrator path):** `processGroup` re-visits each text frame once per wrapping group (7,204 visits for 224 real layers, ≈13 s); page-14 photo-fade band.
- [ ] **Open: a large image-traced illustration (800+ subpath compound) paints solid fill across small areas Figma's own render leaves transparent**, partially obscuring foreground content — reported as "z-index" but confirmed NOT a document-order bug (verified against Figma's real z-order docs) and NOT an export-code bug (the generated `.idml` XML is byte-verified correct against Figma's real source: exact contour count, exact point counts, exact order). Deeply investigated and several strong hypotheses ruled out one at a time — see CHANGELOG `[Unreleased]`'s "Investigated, not fixed" entry for the full trail, including a real-but-harmless point-duplication finding on Affinity's IDML import (recorded as an Affinity SDK hint so it isn't re-chased). Root cause is still open: likely something in how Affinity's own NONZERO fill algorithm behaves for a compound with hundreds of contours, a scale this project's earlier live-verified compound tests (donut/bullseye/"B", a handful of contours each) never exercised. Deliberately paused rather than continuing to guess blind — resume with a per-contour winding audit or bisecting synthetic probes at intermediate contour counts, with actual visual renders at each step.

## Technical Constraints & Lessons
- **Illustrator Canvas Limit:** Reached at ~227 inches. Solved by grid-based positioning and automatic multi-part chunking when a grid would exceed a 14,000pt safe-canvas boundary (see `CHANGELOG.md` v2.9.0).
- **Process Memory:** Iterating over 30,000+ items while creating swatches in a single pass leads to silent failures in Illustrator. Solved using a multi-pass approach (Scan -> Batch Create -> Assign).
- **Color Types:** Illustrator assigns inconsistent color typenames (GrayColor, CMYKColor) to SVG imports. Script now normalizes everything to RGB for style matching.
- **Read-Only Properties:** `ColorModel.SPOT` should not be assigned directly to `colorType`; instead, add to `doc.spots` to create Global Swatches.
- **Character Style Naming:** Styles must be named at the moment of creation in the `add(name)` constructor to be reliable; names are derived from Figma metadata, not Illustrator's post-SVG-import font name (which is often the `Arial` variable-font placeholder — see `docs/text_color_character_styles_learnings.md`).
- **Scope Awareness:** In ExtendScript, nested functions lose access to variables declared in parent functions if not explicitly passed. Crucial for `doc` object availability.
- **Point vs Area Text:** Point Text anchors are unstable when justification changes; converting to Area Text is the only reliable way to physically preserve layouts when combining styles and paragraph alignments.
- **`app.coordinateSystem` is not just a `.left`/`.top` concern** — it also changes what `Artboard.artboardRect` returns. Always read both sides of any position comparison under the same coordinate system. This is the single most expensive lesson in the project (see `pipeline_fidelity_reference.md` Part 1's "general lesson").
- **A variable font's real family name must never reach Illustrator's SVG importer** — it permanently locks the weight axis at 900 (Black) with no scripting way to undo it. Use a static-font placeholder at SVG-export time and reassign the real font per-character after import.
- **Illustrator's Area Type vertical-alignment cannot be set reliably via scripting on every install** — the plugin works around this with a tag-and-guide pattern (companion scripts) rather than fighting the API further. Don't re-attempt Action Manager automation without reading `docs/vertical_align_workflow.md` first — it documents why that path is a dead end.
- **`exportAsync` always renders at the requested DPI regardless of source resolution** — Figma silently upsamples low-res source images with no signal that it happened. See `docs/image_dpi_preflight.md`.
- **(Illustrator) live editable effects can't match Figma — the path rasterizes all effects.** `PageItem.applyEffect()` exists (CS6+, undocumented XML, community-reverse-engineered) and can produce live Drop Shadow / Inner Glow / Gaussian Blur, but its engine can't reproduce Figma exactly: no Spread support (silently ignored), no true inner-shadow offset (only a centred Inner Glow), different multi-shadow blending (separate shadows don't blend into a smooth glow), and a ~2× blur-width difference for the same number. Prototyped and reverted — every effect now bakes to Figma's own PNG render (`hasComplexEffect` → `shouldRasterize`), the only deterministic match. Don't re-attempt without re-reading the CHANGELOG `[Unreleased]` effect note and the Affinity path's "bake the impossible" policy.
- **(Affinity/IDML) `Leading` must be a `<Properties>` child element, not an attribute** — `Leading="14"` on `<CharacterStyleRange>` is silently discarded by Affinity's importer with no error; it must be `<Leading type="unit">14</Leading>` inside `<Properties>`, matching how IDML serializes every other union-typed property (a number OR an enum).
- **(Affinity/IDML) The imported document's RGB/CMYK format comes from `<TransparencyPreference BlendingSpace>` in `Preferences.xml`**, not from the `Space=` on individual `<Color>` swatches and not from any colour-profile declaration — both were tested and confirmed to have zero effect.
- **(Affinity/IDML) A blank line's style must be resolved from its own position** (the character immediately before it), never from "the largest font anywhere in this text box" — the latter looks right until a heading and smaller body copy share one text frame.
- **Figma renders a bare CR (`U+000D`) as ordinary whitespace, never a line break** — only `\n` and ` `/` ` are real breaks. Pasted copy commonly carries stray CRs; treating CR as a break invents extra blank lines that don't exist in Figma's own layout.
- **(Affinity/IDML) `LeftLineEnd`/`RightLineEnd` need the full PascalCase enum-member name** — `TriangleArrowHead`, not `Triangle`; `SimpleArrowHead`, not `Simple`. Same silent-discard failure mode as `Leading` above. A `LINE` node can only report one uniform `strokeCap` for both ends — Figma's UI silently upgrades a Line to a `VECTOR` node the instant its two ends get different caps, so read per-endpoint caps from `vectorNetwork.vertices[0]`/`vertices[last]` for `VECTOR`, not from the node's own `strokeCap`.
- **A Figma `LineNode` does not expose `vectorPaths`** — that property is `VectorNode`-only. A LINE's
  geometry is fully determined without it: `height` is always 0 and the segment runs local `(0,0)` to
  `(width,0)`, with angle carried in `absoluteTransform`. Never fall back to `strokeGeometry` for this
  — that's the outlined stroke (a filled compound band); the synthesized centerline is still the
  better representation even though compound bands ARE now representable in IDML (below), because a
  centerline keeps a real editable stroke weight and arrowhead caps.
- **(Affinity/IDML) Compound shapes with holes ARE representable — multiple `<GeometryPathType>`
  contours under ONE `<PathGeometry>`, hole contours wound opposite (nonzero winding).** The
  2026-08-28 "Affinity's importer can't represent a real hole" verdict came from testing multiple
  `<PathPointArray>` under ONE `<GeometryPathType>` — invalid IDML that Affinity concatenates into
  one self-intersecting path. Disproven live (Affinity 3.2.3, via the Affinity MCP + render_spread):
  reversed-winding donut, "B"-style double counter, and a 3-level bullseye all render correctly;
  two OPEN contours in one item get connected by a fill wedge (so open subpaths stay separate
  items). This is why Outline Text and Outline Strokes were re-enabled on the Affinity tab, and why
  closed multi-subpath vectors now emit as compound items (code.js + `renderShape` compound
  support, ui.html) instead of rasterizing to PNG.
- **(Affinity/IDML) NONZERO sources must keep their contour winding VERBATIM — never depth-normalize
  them.** Affinity fills compounds with nonzero (live-proven), and Figma renders each vectorPaths
  entry correctly with its own stated rule — so a NONZERO source's directions are already correct
  as given. The first compound implementation depth-normalized everything and a real geometric
  font broke: many fonts build glyphs from OVERLAPPING same-direction primitives ("H" = stem +
  stem + crossbar), the normalizer saw the crossbar's anchor inside a stem, assumed hole, flipped
  it, and the crossbar subtracted — thin slivers across E/A/B/R/G/H. Verified live twice: the
  imported compound's contour dump (46 contours, H's crossbar a 12.5×2.5pt band between the stems)
  and a probe IDML (flipped-crossbar H → slivers; verbatim H → solid). Containment alone cannot
  distinguish a nested counter from an overlapping sibling — only the source's `windingRule` can.
  Depth-based conversion (`waNormalizeCompoundWinding`) is reserved for EVENODD sources, whose
  direction-blind nesting must be converted for direction-sensitive nonzero.
- **(Affinity/IDML) A `clipsContent` + `cornerRadius` clip mask needs a real rounded-polygon clip,
  not a bounding-box clip.** The existing Sutherland-Hodgman clipper (`idmlClipPolygonToRect`) only
  ever clipped against 4 fixed axis-aligned edges; a rounded/pill/stadium clip container degraded to
  its plain bbox, silently squaring off any child whose color came entirely from being clipped (a
  common badge-component pattern: a sharp rectangle "Vector" fill + a rounded `clipsContent`
  container is what makes it *look* like a pill). Fix: flatten the rounded rect into a straight-edge
  polygon (`idmlRoundedRectClipPoints`) and generalize the clipper to clip against ANY convex
  polygon's own edges in order (`idmlClipPolygonToConvexPoly`), not just 4 fixed ones — the
  unrounded case still takes the original fast 4-edge path, byte-identical to before.
- **(Affinity/IDML) A closed straight-edged contour (all `PathPointType` entries with
  `LeftDirection`/`RightDirection` equal to `Anchor`) imports with roughly 3x its real point count —
  but every extra point is an exact coincident duplicate of a real vertex, confirmed by dumping full
  coordinates on both a synthetic 10-point control and a real 2410-point contour (both ~3x, same
  ratio at wildly different scale).** This is cosmetic, not a geometry/fill bug — duplicate points on
  a straight edge can't change NONZERO/EVENODD fill, area, or rendered shape. Don't treat a
  point-count mismatch alone as evidence of real corruption; verify actual coordinates/bounding box.
  (This was chased as a lead for the mountain-illustration bug below and ruled out.)
- **Figma's plugin manifest has no `"icon"` field for regular (non-widget) plugins.** Adding one
  throws `Manifest has unexpected extra property: icon` at load time. The icon shown in Figma's
  Plugins & widgets search/listing panel for a local/dev plugin is an auto-generated placeholder tied
  to the plugin's `id` and cannot be customized from the manifest — only via a separate upload during
  Community publishing. Don't re-attempt this from `manifest.json`.
- **(Illustrator) `characterAttributes.leading = X` is silently discarded whenever
  `characterAttributes.autoLeading` is still `true` on that character** — no exception, no error,
  Illustrator just keeps auto-computing ~120% of font size instead and the assignment has zero
  effect. `autoLeading = false` must be set immediately before the `.leading` write, every time,
  not just once somewhere upstream. Found only via a live write-then-read-back probe (wrote 10.08,
  read back 7.56) — a bare try/catch around the write can't reveal this, since no exception is ever
  thrown. If a leading value looks like it "isn't sticking" despite the write code looking correct,
  check `autoLeading` first before chasing anything else.
- **The JSX's `logMsg` is a permanent no-op stub for performance** (real file I/O per call is too
  costly on a large deck) — but every call site is left in place throughout the script specifically
  so it can be swapped for a real file-writing implementation cheaply when live debugging is
  actually needed, without re-instrumenting from scratch. This is how the autoLeading bug above was
  found: static code reading alone couldn't have caught it. Revert to the no-op once done; don't
  ship real logging (or a lingering read-back diagnostic, which costs an extra host round-trip per
  call) by accident.

## Workspace Architecture
- `Export_to_Illustrator_Figma_Plugin/figma-plugin/`: the Figma plugin itself (`code.js`, `ui.html`, `manifest.json`). All JSX (main script + the two vertical-align companion scripts) is generated as strings inside `ui.html` and bundled into the export ZIP at export time — there is no separate `illustrator-scripts/` source folder to maintain in sync.
- `docs/`: deep-dive investigation logs per problem area, tied together by `docs/pipeline_fidelity_reference.md`.
- `Export_to_Illustrator_Figma_Plugin/engine/`: build tooling + sources for the vendored FramePress engine bundled into `code.js`/`ui.html` for the Affinity target (see CHANGELOG `[Unreleased]`); `legacy-ui/`: earlier panel UIs kept for reference (see its `README.txt`).
- `Test_Export/`: real export artifacts used for manual verification. Not part of the shipped plugin; excluded from routine commits.
- Root directory strictly reserved for documentation (`README.md`, `CHANGELOG.md`, `CONTEXT.md`, `HANDOFF.md`).

## Open Considerations
- Potential support for Paragraph Styles in future updates.
- Custom gap settings between frames in the grid (already partially supported via `gapSpacing`).
- Image upscaling for images that fail the DPI Preflight check — deliberately deferred; see `docs/image_dpi_preflight.md` for the tradeoffs (a naive resample adds nothing, real AI upscaling needs a third-party API key and uploading client artwork off-platform).
