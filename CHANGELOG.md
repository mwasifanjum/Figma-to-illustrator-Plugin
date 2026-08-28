# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased] - Affinity / IDML native export

The plugin now bundles a second, independent export path alongside the existing SVG+JSX/Illustrator
one: a native `.idml` (Figma-Export.idml) built directly in `ui.html` and opened straight in Affinity
(File → Open) — genuinely editable text, real named colour swatches, real character styles, and
linked (not embedded) images, with no Illustrator step in between. Ported from a sibling project's
scene-walker and progressively hardened against several real 54-page client-deck exports this
session. Bundled `AFFINITY_README.txt` and an experimental `Affinity_Arrange_Artboards_EXPERIMENTAL.js`
(floating-artboard conversion, since Affinity's Artboard tool refuses to work inside a multi-page
Layout document) ship in every export ZIP alongside it.

### Fixed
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
  out automatically, so text renders at its correct size with no extra step. The script stays bundled
  as a harmless one-click fallback, but is no longer described as required, and the "run this first"
  language is removed from the README and the export-complete toast.

### Added
- Real native vector geometry for single-subpath `VECTOR`/`LINE`/`STAR`/`POLYGON` nodes — full cubic/
  quadratic bezier control-point data parsed from Figma's own SVG path data
  (`parseSimpleSvgPath`/`transformPathPoints`, `code.js`), not an approximated bounding box. Falls
  back to a rasterized PNG only for compound (multi-subpath) paths this parser can't fully represent.
- Text-case baking (`UPPER`/`LOWER`/`TITLE`), underline/strikethrough runs, per-paragraph
  `SpaceAfter` from Figma's real "Paragraph spacing", and `FirstBaselineOffset` (Figma's Vertical
  Trim, Standard vs. Cap-height) all now round-trip into IDML.
- Overset-prevention margins (structural per-paragraph height floor + a width margin for single-line/
  hug-width/naturally-wrapping text) — mitigates, but cannot fully eliminate, wrap-point differences
  caused by IDML referencing fonts by name only (Affinity resolves e.g. "Inter" to whatever cut it has
  installed, which can measure subtly differently than Figma's own render).

### Known limitations
- Font-substitution wrap-point divergence for naturally-wrapping paragraphs can still shift a word to
  the line above/below versus Figma's own render, since Affinity resolves fonts by name only.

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
