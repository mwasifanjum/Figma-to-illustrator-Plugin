# Implementation Plan: Export Options, UI Updates & Illustrator Styles

This plan outlines the approach for developing the four new features requested. 

## Proposed Changes

### Feature 1 & 2: Figma Plugin Enhancements (`code.js` & `ui.html`)
- [x] **Real-time Selection Updates:** 
  - Add `figma.on('selectionchange', ...)` to `code.js` so that picking new frames immediately updates the UI counter and enables/disables the export button dynamically. [DONE]
- [x] **"Actual Size" vs "Inches" toggle:** 
  - Update `ui.html` to include a toggle switch or dropdown: "Scale to Width (inches)" and "Actual Size (1:1)". 
  - If "Scale" is selected, use the current logic. If "Actual" is selected, the grid calculation in `code.js` will bypass `frameScaleFactor` (making it `1.0`), ensuring frames retain their native pixel layout size when exported. Note: The grid distribution logic will be adapted so `x` positions calculate dynamically from actual frame widths rather than uniform scaled widths. [DONE]
  
***

### Feature 3 & 4: Illustrator Exactly-Named Styles (`code.js` & `.jsx`)
- [x] **Figma Metadata Extraction (`code.js`):**
  - While exporting, the plugin will check if an element (text or shape) uses a **Figma Shared Style**.
  - It will capture the **exact name** of that style (e.g., "Main Header" or "Brand/Secondary-Green").
  - This name will be injected into the SVG code as a suffix on the item's ID (e.g., `id="TextLayer__STYLE_Main_Header"`). [DONE]
- [x] **Illustrator Reconstruction (`.jsx`):**
  - The script will scan for these `__STYLE_` and `__SWATCH_` markers.
  - It will automatically create a new Illustrator `Character Style` or `Swatch` with that **exact name** if it doesn't exist yet.
  - It will then link the object directly to that style/swatch, so editing the style in Illustrator updates all instances instantly. [DONE]

### Feature 5: Structural Workspace Refactor [DONE]
- Segmented the project into `/figma-plugin` and `/illustrator-scripts` subdirectories.
- Enforced strict kebab-case naming for all code executables.
- Purged all localized file backups in favor of Git Version Control.
- Updated documentation (README, CONTEXT) and internal manifest paths.

## Open Questions

> [!IMPORTANT] 
> **Figma Style Names vs Auto-Generation:** For the text styles and color swatches in Illustrator, do you need them to **inherit the exact style names you made in Figma** (e.g., "Heading 1", "Primary Blue")? 
> 
> *If no:* The plan above (auto-generating styles via Illustrator JSX based on unique colors and fonts used) is the fastest and cleanest approach. 
> *If yes, you need the exact Figma names:* We will need to implement a data-passing system where Figma writes hidden metadata into the SVG so Illustrator knows what the original Figma layer styles were called. 

## Version & Documentation Management

- **Incremental Tracking:** We will maintain the versioning in `CHANGELOG.md`. 
- **Manifest Updates:** We will update `manifest.json` to include a version tag (starting from `2.6.0`).
- **Context Preservation:** `CONTEXT.md` will be updated after each major feature is verified.

## Verification Plan

### Manual Verification
1. Open Figma and test selecting/deselecting frames to ensure the plugin's "frames selected" count updates in real-time.
2. Select frames of varied sizes and use the "Actual Size" export option.
3. Open the resulting SVG in Illustrator and run the `.jsx` script.
4. Verify all frames retained their original 1:1 pixel size and that the new Swatches and Character Styles panels correctly populated and hooked up to the artwork.

## Post-Implementation Results: What Worked vs. What Didn't

### What Worked Perfectly
- **Real-time Selection:** Using `figma.on("selectionchange")` provides a very responsive feel.
- **Dual Scaling:** The 8-column grid distribution works flawlessly for both fixed and actual sizes.
- **Character Style Reconstruction:** Using `doc.characterStyles.add(name)` consistently generates editable styles.
- **SVG Pattern Removal:** A custom cleanup loop successfully purges "white square" patterns from the swatches panel.

### Major Technical Blockers (And how they were solved)
- **The 30,000 Item Crash:** Initially, the script tried to create swatches while iterating thousands of items. This caused Illustrator's memory to lock up. **Solution:** Moved to a **4-pass architecture** (Scan -> Batch Create unique swatches -> Assign colors -> Apply Character styles).
- **The Read-Only Property Trap:** Attempting to assign `ColorModel.SPOT` to `colorType` after creation crashed the script. **Solution:** Creating the swatch directly via `doc.spots.add()` automatically makes it global without needing dangerous property writes.
- **Color Normalization:** Illustrator often misidentified SVG colors as `GrayColor` or `CMYKColor`. **Solution:** Added a `toRGB()` conversion bridge to ensure all colors are correctly identified for swatch naming.
- **Manifest Versioning:** Adding a `version` field to `manifest.json` causes Figma to reject the plugin. **Solution:** We strictly use `CHANGELOG.md` for version tracking instead.

### Safe Export & Multipart Segmentation [DONE]
- [x] **Smart Chunking (v2.9.0)**: Automatically segments batches exceeding 14,000pt into multiple SVG parts.
- [x] **Grid Centering**: Finalized coordinate math to sync perfectly with Illustrator's importer.
- [x] **UI Polish**: Set 'Actual Size' as default and cleaned up nested input groups.

---
*Drafted: 2026-04-14*
*Updated: 2026-04-20*
*Project Lead: Antigravity AI*
