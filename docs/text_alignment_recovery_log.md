# Text Alignment Recovery & Logic — Evolution Log

This document tracks the failed strategies, core learnings, and the final "Baked-in Metadata" architecture used to achieve perfect text alignment during Figma-to-Illustrator handoff.

---

## Phase 1: SVG-Embedded Metadata (FAILED)

### The Attempt
Inject JSON metadata into the SVG string during export using hidden elements:
```html
<text style="display:none" class="figma-meta">{"id":"123:456", "align":"RIGHT"}</text>
```
The goal was for the Illustrator JSX script to scan the document for these tags after import.

### Why it Failed
**Illustrator's SVG Importer is Destructive.**
- It strips custom `<metadata>` tags.
- It discards any element with `display:none` or `visibility:hidden`.
- It ignores custom attributes (like `data-figma-id`).
- **Result:** The metadata was deleted before the JSX script could ever see it.

---

## Phase 2: Mangled Name Matching (FAILED)

### The Attempt
Naming SVG layers with the Figma Node ID (e.g., `id="123:456"`) and matching them in Illustrator.

### Why it Failed
**XML Encoding & Normalization.**
- Illustrator converts `;` and `:` in layer names into underscores (`_`) or XML hex codes (`_x3B_`).
- Figma node IDs rely heavily on these characters.
- **Result:** A lookup for `123:456` in the metadata map would fail because the layer in Illustrator was named `123_456`.

---

## Phase 3: Node ID Volatility (FAILED)

### The Attempt
Using the `node.id` property inside the Figma plugin's `injectTextMetadata` function.

### Why it Failed
**Outlining creates new nodes.**
- The plugin calls `detachAndOutline()` to handle symbol instances and complex layouts.
- This creates a **detached copy** with new, unique IDs.
- **Result:** The SVG IDs (set before outlining) matched the original IDs, but the metadata map (generated during outlining) used the new random IDs. Lookup failed again.

---

## Phase 4: The "Baked-in" Solution (SUCCESSFUL)

### 1. Delivery Architecture
**Bypass the SVG.** 
- The Figma plugin accumulates all metadata into a clean JavaScript array (`metaList`).
- During the ZIP packaging phase in `ui.html`, this array is injected into the boilerplate of the `.jsx` script as a global variable:
  ```javascript
  var BAKED_FIGMA_META = [...];
  ```
- **Result:** No dependence on the SVG DOM; metadata is 100% persistent.

### 2. Stable Key Generation
**Use the Name, not the ID.**
- Before outlining, we set the text frame name to `TID_<OriginalID>__<TextContent>`.
- Inside `injectTextMetadata`, we extract the `TID` prefix from the **name** property.
- Since names are preserved during outlining even if IDs change, the metadata key now perfectly matches the SVG layer ID.

### 3. Illustrator Normalization
**Mirror the Mangle.**
- Both `code.js` and `ui.html` now run a normalization pass: `.replace(/[:;]/g, "_")`.
- The JSX `unescapeAIName` function handles both underscores and Illustrator's `_x hex _` format.
- **Result:** Reliable one-to-one matching between Illustrator's document objects and the baked metadata.

---

## Phase 5: Alignment Persistence (ONGOING)

### The Learnings
- **SVG Flattening:** Illustrator's SVG export flattens paragraph alignment into absolute x/y positions. You cannot verify "live" alignment by looking at an SVG file; it must be checked in the Illustrator Paragraph Panel.
- **Point to Area Conversion:** Converting `POINTTEXT` to `AREATEXT` is essential to "unlock" the bounding box so alignment can be applied without moving the text visually.
- **The "Nuclear" Second Pass:** Because moving items between groups or layers can reset paragraph properties, a final "Second Pass" was implemented in the JSX:
  - It iterates **every** TextFrame in the document.
  - Matches it against metadata.
  - Re-applies `justification` immediately before the script ends.

---

## Critical Rules for Future Debugging
1. **Never use `tf.id`** in Figma after a detach/outline; always use the `name` set during `prepareTextNames`.
2. **Never rely on SVG tags** for metadata delivery; use `BAKED_FIGMA_META`.
---

## Phase 6: The Space vs. Underscore Bug (THE FINAL FIX)

### The Attempt
Even after implementing the robust Baked-in Metadata and the Second Pass, certain Center and Right aligned text frames (especially lone text boxes not part of a larger group) were still importing as Left-aligned.

### Why it Failed Initially
**Illustrator's Variable SVG Renaming Rules:**
- For `<g id="f1_TID_123_456__Name">`, Illustrator names the grouped layer `f1_TID_123_456__Name` (Underscores preserved).
- For an isolated `<text id="f1_TID_123_456__Name">`, Illustrator wraps it inside an artificial `GroupItem` but **strips the underscores and replaces them with spaces**, naming the layer `f1 TID 123 456 Name`.
- **Result:** The `findMeta` function was looking for exact key matches (`f1_TID_123_456`). `f1 TID 123 456`.indexOf("f1_TID_123_456") failed completely, meaning these frames returned a `null` metadata object and defaulted to Left alignment.

### The Solution
Modifying the `unescapeAIName` normalization function within `ui.html` so that it normalizes **spaces** alongside colons and semicolons:
```javascript
s = s.replace(/[:; ]/g, "_");
```
Once spaces were neutralized, the recursive Second Pass successfully matched every layer—whether wrapped in an original `<g>` or an artificial space-separated generated `<GroupItem>`. This officially solved perfectly persistent Text Alignment.
