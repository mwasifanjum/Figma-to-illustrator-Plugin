# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.6.1] - 2026-04-16

### Fixed
- **Font loss on export**: Text elements in certain frames were rendering in Arial instead of the original font in Illustrator. Root cause was `fixTextBoxes()` only preserving `style=""` and `fill=""` attributes when reconstructing `<text>` elements. Figma SVG exports can store font info as direct attributes (`font-family`, `font-weight`, `font-size`) rather than inside `style=""`. The fix now preserves the **entire original attribute string** from the `<text>` tag, stripping only the positional attributes we re-supply (`id`, `x`, `y`, `text-anchor`), so no font metadata is ever lost.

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
