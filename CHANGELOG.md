# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
