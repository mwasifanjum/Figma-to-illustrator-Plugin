# Illustrator ExtendScript Text Color & Character Style Preservation Learnings

## Overview
When converting complex SVG text structures from Figma into native Illustrator text frames and applying typography/character styles, several deep Adobe Illustrator ExtendScript DOM quirks can cause:
1. Text color loss (text reverting to default black `#000000`).
2. Incorrect Character Style naming (e.g. styles named `ArialMT 5.04pt` instead of `Reddit Sans Condensed Bold 38pt`).
3. Overlapping / squished text lines due to auto-leading conflicts.
4. Overset text (`[+]` red overflow indicator) due to tight Figma bounding boxes.

This document details the exact root causes discovered and the architectural solutions implemented to solve them.

---

## Key Technical Learnings & Solutions

### 1. ExtendScript Object Lifecycle & Color Reference Invalidation
* **Problem:** In ExtendScript, calling `srcTextFrame.textRange.move(destTextFrame)` destroys the DOM nodes of the source text range. If you hold a reference to `srcChar.characterAttributes.fillColor` in a variable, that reference is invalidated/destroyed during `.move()`. When assigned back to the new text, Illustrator silently fails or falls back to black.
* **Solution:** Create a `cloneColor(c)` helper that deeply clones color values (`RGBColor`, `CMYKColor`, `GrayColor`) into brand-new, untethered objects (`new RGBColor()`, `new CMYKColor()`) *before* moving text ranges.
* **Array-based Character Preservation:** Never assume a text frame has uniform color. Always extract an array of cloned colors for *all* characters (`saveColors(textItem)`), perform text moves/rebuilding, and restore each character's color at the very end (`restoreColors(textItem, colors)`).

### 2. `CharacterStyle.applyTo()` Resetting Local Attributes
* **Problem:** Illustrator's `CharacterStyle.applyTo(textRange)` resets all character attributes to match the style definition. Any attribute not explicitly set in the style definition falls back to the document default (black fill color). Even if `applyTo` is called with `clearingOverrides = false`, applying a style whose fill color is undefined or black will overwrite local color overrides.
* **Solution:** 
  1. Pass `true` as the second argument to `applyTo(textRange, true)` to explicitly skip applying fill colors from character styles.
  2. Perform `saveColors(item)` at the very beginning of processing a text frame, and `restoreColors(item, savedColors)` as the very last step after *all* `applyTo()` calls have completed.

### 3. SVG Placeholder Font Names vs. Metadata Style Names
* **Problem:** During SVG processing, all font-family attributes are normalized to `"Arial"` to prevent Illustrator's native SVG importer from creating broken variable font/axis bindings. Consequently, reading `textItem.textRange.characterAttributes.textFont.name` live from Illustrator returns `ArialMT`, causing created Character Styles to be named `ArialMT 5.04pt...`.
* **Solution:** Construct Character Style names strictly using Figma metadata (`meta.ff` and `meta.fs`), e.g., `meta.ff + " " + meta.fs + " " + meta.s + "pt"`, producing clean, human-readable styles like `Reddit Sans Condensed Bold 38pt`.

### 4. Metadata Lookup ID Matching & Bracket Escaping
* **Problem:** When merging multi-fragment text items (like `allText` groups) into Area Text frames, the frame was given the name `123:456__MULTICOLOR__`. However, the metadata lookup function `findMeta()` searched for keys using `indexOf("[" + key + "]")`. Because square brackets were missing in the frame name, `findMeta()` returned `null` for merged text frames.
* **Consequence of `findMeta()` failure:**
  - `meta.lh` was null, skipping line-height overrides and causing line squishing/overlapping.
  - `meta.ff` and `meta.fs` were null, skipping proper font assignments and style creation.
* **Solution:** Ensure all merged text frame names format key identifiers with square brackets, e.g. `[" + meta.k + "]__MULTICOLOR__`.

### 5. Area Text Box Height Padding
* **Problem:** Figma allows fixed-size text boxes where text overflows visibly beyond the container bounds. Illustrator Area Text (`areaText`), however, hides overflowing text and displays a red overset `[+]` icon if the path height is even 1pt shorter than the text flow height (due to leading differences).
* **Solution:** When creating Area Text boxes in `rebuildAsAreaText()`, add a generous 50pt vertical padding buffer to `boxHeight`. This provides ample room for multi-line text flows without creating excessively long bounding boxes.

---

## Architectural Flow for Text Processing (Pass 4)

```mermaid
graph TD
    A[Start Text Frame Processing] --> B[Save Cloned Character Colors via saveColors]
    B --> C[Unbind Native SVG Styles via Normal Character Style]
    C --> D[Lookup Metadata via findMeta with Brackets]
    D --> E[Derive Style Name using meta.ff & meta.fs]
    E --> F[Create/Get CharacterStyle without Color Baking]
    F --> G[Apply CharacterStyle with applyTo(textRange, true)]
    G --> H[Apply Direct Font & Strict Line-Height Override]
    H --> I[Restore Cloned Colors via restoreColors]
    I --> J[Complete Processing]
```

## Summary of Modified Files
- `ui.html`: Updated `moveTextPreservingColor`, `saveColors`, `restoreColors`, `findMeta` bracket naming in `processGroup`, Character Style name generation, and `applyTo` color protection.
