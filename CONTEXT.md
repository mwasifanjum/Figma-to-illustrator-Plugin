# CONTEXT.md - Project State

## Project Overview
**Name:** Export to Illustrator (Figma Plugin)
**Objective:** Seamlessly export Figma designs to Adobe Illustrator while maintaining editable text and organizing frames into a manageable layout.

## Current "Brain State"
We have identified a critical limitation in the current export logic: exporting many frames (30-40+) in their original horizontal layout from Figma can exceed Adobe Illustrator's maximum canvas size (approx 227 inches), leading to clipping or crashes. 

We are shifting the export strategy from "Absolute Positioning" to "Grid-Based Layout" within the plugin itself to resolve this before the SVG is even opened in Illustrator.

## Completed Tasks
- [x] Initial development of `code.js` to handle SVG export with `svgOutlineText: false`.
- [x] Implementation of `ui.html` with JSZip for packaging assets.
- [x] Creation of `CreateArtboardsAndMergeText.jsx` Illustrator script for post-processing.
- [x] Successful image linking (linked PNGs instead of base64) to keep SVG files lightweight.
- [x] Basic text alignment preservation through ID suffixing (`__ALIGN_CENTER`, etc.).
- [x] Implemented Real-time selection tracking (UI updates instantly on selection change).
- [x] Implemented Scaling Modes: "Actual Size" (1:1) and "Scale to Width" (inches).
- [x] Developed Metadata-Passing system: Figma style names are now preserved and suffix SVG IDs.
- [x] Implemented Robust Style Reconstruction: Now works on documents with 30,000+ items using multi-pass processing.
- [x] Global Swatches: Swatches are now created as "Spot Colors" (Global) for document-wide editing.
- [x] Automatic Cleanup: Script removes junk pattern swatches generated during SVG import.

## Technical Constraints & Lessons
- **Illustrator Canvas Limit:** Reached at ~227 inches. Solved by grid-based positioning (8 columns) and centering exports.
- **Process Memory:** Iterating over 30,000+ items while creating swatches in a single pass leads to silent failures in Illustrator. Solved using a multi-pass approach (Scan -> Batch Create -> Assign).
- **Color Types:** Illustrator assigns inconsistent color typenames (GrayColor, CMYKColor) to SVG imports. Script now normalizes everything to RGB for style matching.
- **Read-Only Properties:** `ColorModel.SPOT` should not be assigned directly to `colorType`; instead, add to `doc.spots` to create Global Swatches.
- **Character Style Naming:** Styles must be named at the moment of creation in the `add(name)` constructor to be reliable.
- **Scope Awareness:** In ExtendScript, nested functions lose access to variables declared in parent functions if not explicitly passed. Crucial for `doc` object availability.
- **Point vs Area Text:** Point Text anchors are unstable when justification changes; converting to Area Text is the only reliable way to physically preserve layouts when combining styles and paragraph alignments.

## Workspace Architecture
The project has been refactored into a clear, production-standard structure:
- `/figma-plugin/`: Contains all Figma plugin elements (`code.js`, `ui.html`, `manifest.json`).
- `/illustrator-scripts/`: Contains the JSX post-processing scripts (`create-artboards-and-merge-text.jsx`).
- Root directory strictly reserved for documentation.

## Open Considerations
- Potential support for Paragraph Styles in future updates.
- Custom gap settings between frames in the grid.
