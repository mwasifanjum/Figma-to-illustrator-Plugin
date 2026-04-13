# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.5.0] - 2026-04-13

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
